const { CapacitorUpdater } = require('@capgo/capacitor-updater');

CapacitorUpdater.notifyAppReady();
const { onObjectFinalized } = require("firebase-functions/v2/storage");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const { onUserCreated } = require("firebase-functions/v2/auth");
const { getFirestore } = require("firebase-admin/firestore");
const { getStorage } = require("firebase-admin/storage");
const admin = require("firebase-admin");
const path = require("path");
const os = require("os");
const fs = require("fs");
const ffmpeg = require("ffmpeg-static");
const ffprobe = require("ffprobe-static");
const spawn = require("child-process-promise").spawn;

if (!admin.apps.length) {
  admin.initializeApp();
}

/**
 * @fileOverview Jefis Adaptive Video Transcoding Engine (HLS).
 * Automatically triggers on Reel uploads to generate 3 bitrate tiers: 360p, 480p, 720p.
 */

exports.transcodeReel = onObjectFinalized({
  memory: "2GiB",
  timeoutSeconds: 540,
  cpu: 1,
}, async (event) => {
  const fileBucket = event.data.bucket;
  const filePath = event.data.name;

  if (!filePath.startsWith("reels/") || !filePath.endsWith(".mp4")) {
    return console.log("Not a reel MP4 source. Node ignored.");
  }

  const pathParts = filePath.split("/");
  const userId = pathParts[1];
  const filename = pathParts[2];
  const videoId = filename.split(".")[0];

  const db = getFirestore();
  const reelDocRef = db.collection("reels").doc(videoId);

  const tempDir = path.join(os.tmpdir(), videoId);
  const localFilePath = path.join(os.tmpdir(), filename);
  const thumbnailPath = path.join(os.tmpdir(), "thumbnail.jpg");

  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir);

  try {
    const bucket = getStorage().bucket(fileBucket);
    await bucket.file(filePath).download({ destination: localFilePath });

    const { stdout } = await spawn(ffprobe.path, [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      localFilePath
    ]);
    const duration = parseFloat(stdout.toString());

    await spawn(ffmpeg, [
      "-i", localFilePath,
      "-ss", "00:00:00.500",
      "-vframes", "1",
      thumbnailPath
    ]);

    const hlsArgs = [
      "-i", localFilePath,
      "-filter_complex",
      "[0:v]split=3[v1,v2,v3]; [v1]scale=w=640:h=360[v1out]; [v2]scale=w=854:h=480[v2out]; [v3]scale=w=1280:h=720[v3out]",
      "-map", "[v1out]", "-c:v:0", "libx264", "-b:v:0", "800k", "-maxrate:v:0", "856k", "-bufsize:v:0", "1200k",
      "-map", "[v2out]", "-c:v:1", "libx264", "-b:v:1", "1400k", "-maxrate:v:1", "1500k", "-bufsize:v:1", "2100k",
      "-map", "[v3out]", "-c:v:2", "libx264", "-b:v:2", "2500k", "-maxrate:v:2", "2675k", "-bufsize:v:2", "3750k",
      "-map", "a:0", "-c:a", "aac", "-b:a:0", "96k",
      "-map", "a:0", "-c:a", "aac", "-b:a:1", "128k",
      "-map", "a:0", "-c:a", "aac", "-b:a:2", "160k",
      "-f", "hls",
      "-hls_time", "6",
      "-hls_playlist_type", "vod",
      "-hls_flags", "independent_segments",
      "-master_pl_name", "master.m3u8",
      "-var_stream_map", "v:0,a:0 v:1,a:1 v:2,a:2",
      path.join(tempDir, "stream_%v.m3u8")
    ];

    await spawn(ffmpeg, hlsArgs);

    const hlsBaseDir = `reels-hls/${userId}/${videoId}/`;
    const files = fs.readdirSync(tempDir);
    
    await Promise.all(files.map(file => {
      return bucket.upload(path.join(tempDir, file), {
        destination: hlsBaseDir + file,
        metadata: { 
            contentType: file.endsWith(".m3u8") ? "application/x-mpegURL" : "video/MP2T",
            cacheControl: 'public, max-age=31536000'
        }
      });
    }));

    const masterPlaylistUrl = `https://firebasestorage.googleapis.com/v0/b/${fileBucket}/o/${encodeURIComponent(hlsBaseDir + "master.m3u8")}?alt=media`;
    const thumbDestination = `reels-thumbnails/${userId}/${videoId}.jpg`;
    await bucket.upload(thumbnailPath, { destination: thumbDestination });
    const thumbUrl = `https://firebasestorage.googleapis.com/v0/b/${fileBucket}/o/${encodeURIComponent(thumbDestination)}?alt=media`;

    await reelDocRef.set({
      hlsUrl: masterPlaylistUrl,
      thumbnailUrl: thumbUrl,
      duration: Math.round(duration),
      status: "ready",
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    await bucket.file(filePath).delete();

  } catch (error) {
    console.error("Transcoding Failure:", error);
    await reelDocRef.set({ status: "error", error: error.message }, { merge: true });
  } finally {
    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    if (fs.existsSync(thumbnailPath)) fs.unlinkSync(thumbnailPath);
    if (fs.existsSync(tempDir)) {
      const files = fs.readdirSync(tempDir);
      files.forEach(f => fs.unlinkSync(path.join(tempDir, f)));
      fs.rmdirSync(tempDir);
    }
  }
});

/**
 * Scheduled Cleanup: Story Archival Nodes (24h TTL)
 * Runs every hour to purge expired transmission logs.
 */
exports.cleanupExpiredStories = onSchedule("every 1 hours", async (event) => {
  const db = getFirestore();
  const now = admin.firestore.Timestamp.now();
  
  const storiesQuery = db.collectionGroup("stories")
    .where("expiresAt", "<", now)
    .where("status", "==", "active");

  const snapshot = await storiesQuery.get();
  const batch = db.batch();

  snapshot.docs.forEach(doc => {
    // Soft delete: Mark as expired to keep data for analytics/audit
    batch.update(doc.ref, { status: "expired", expiredAt: now });
  });

  if (snapshot.size > 0) {
    await batch.commit();
    console.log(`Jefis Signal: Purged ${snapshot.size} expired story nodes.`);
  }
});

/**
 * Wallet Node Initialization: Auth Trigger (Gen 2)
 * Automatically establishes a zero-balance wallet for every new Jefis member.
 */
exports.createUserWallet = onUserCreated(async (event) => {
    const user = event.data;
    const db = getFirestore();
    const walletRef = db.collection('wallets').doc(user.uid);
    
    await walletRef.set({
      userId: user.uid,
      balance: 0,
      currency: 'TZS',
      lastUpdated: admin.firestore.FieldValue.serverTimestamp()
    });
    
    console.log(`Jefis Financial Sync: Wallet established for node ${user.uid}`);
});

/**
 * Pro Subscription Expiration Checker: Scheduled Trigger (Gen 2)
 * Runs daily to revert expired Pro subscriptions back to the Freemium node.
 */
exports.auditSubscriptions = onSchedule("every 24 hours", async (event) => {
    const db = getFirestore();
    const now = admin.firestore.Timestamp.now();

    const expiredUsersQuery = await db.collection('users')
      .where('subscriptionPlan', '==', 'pro')
      .where('subscriptionExpiresAt', '<=', now)
      .get();

    if (expiredUsersQuery.empty) return;

    const batch = db.batch();
    expiredUsersQuery.docs.forEach((doc) => {
      batch.update(doc.ref, { 
          subscriptionPlan: 'freemium',
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    });

    await batch.commit();
    console.log(`Jefis Subscription Audit: Reverted ${expiredUsersQuery.size} expired Pro nodes.`);
});
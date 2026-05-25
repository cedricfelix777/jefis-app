const { onObjectFinalized } = require("firebase-functions/v2/storage");
const { getFirestore } = require("firebase-admin/firestore");
const { getStorage } = require("firebase-admin/storage");
const admin = require("firebase-admin");
const path = require("path");
const os = require("os");
const fs = require("fs");
const ffmpeg = require("ffmpeg-static");
const ffprobe = require("ffprobe-static");
const spawn = require("child-process-promise").spawn;

admin.initializeApp();

/**
 * @fileOverview Jefis Video Transcoding Engine (HLS).
 * Automatically triggers on Reel uploads to generate adaptive bitrate streams.
 */

exports.transcodeReel = onObjectFinalized({
  memory: "2GiB",
  timeoutSeconds: 540,
  cpu: 1,
}, async (event) => {
  const fileBucket = event.data.bucket;
  const filePath = event.data.name;
  const contentType = event.data.contentType;

  // 1. Path Guard: Only process MP4 Reels
  if (!filePath.startsWith("reels/") || !filePath.endsWith(".mp4")) {
    return console.log("Not a reel MP4. Skipping.");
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

    // 2. Download source
    await bucket.file(filePath).download({ destination: localFilePath });
    console.log("Downloaded reel source:", filename);

    // 3. Extract Metadata (Duration)
    const { stdout } = await spawn(ffprobe.path, [
      "-v", "error",
      "-show_entries", "format=duration",
      "-of", "default=noprint_wrappers=1:nokey=1",
      localFilePath
    ]);
    const duration = parseFloat(stdout.toString());

    // 4. Generate Thumbnail (at 1s mark)
    await spawn(ffmpeg, [
      "-i", localFilePath,
      "-ss", "00:00:01",
      "-vframes", "1",
      thumbnailPath
    ]);

    // 5. Transcode to HLS (3 Tiers: 360p, 720p, 1080p)
    // Command creates segments and playlists in temp directory
    const hlsArgs = [
      "-i", localFilePath,
      "-filter_complex",
      "[0:v]split=3[v1,v2,v3]; [v1]scale=w=640:h=360[v1out]; [v2]scale=w=1280:h=720[v2out]; [v3]scale=w=1920:h=1080[v3out]",
      "-map", "[v1out]", "-c:v:0", "libx264", "-b:v:0", "800k", "-maxrate:v:0", "856k", "-bufsize:v:0", "1200k",
      "-map", "[v2out]", "-c:v:1", "libx264", "-b:v:1", "2500k", "-maxrate:v:1", "2675k", "-bufsize:v:1", "3750k",
      "-map", "[v3out]", "-c:v:2", "libx264", "-b:v:2", "5000k", "-maxrate:v:2", "5350k", "-bufsize:v:2", "7500k",
      "-map", "a:0", "-c:a", "aac", "-b:a:0", "96k",
      "-map", "a:0", "-c:a", "aac", "-b:a:1", "128k",
      "-map", "a:0", "-c:a", "aac", "-b:a:2", "192k",
      "-f", "hls",
      "-hls_time", "6",
      "-hls_playlist_type", "vod",
      "-hls_flags", "independent_segments",
      "-master_pl_name", "master.m3u8",
      "-var_stream_map", "v:0,a:0 v:1,a:1 v:2,a:2",
      path.join(tempDir, "stream_%v.m3u8")
    ];

    console.log("Transcoding initiated...");
    await spawn(ffmpeg, hlsArgs);
    console.log("Transcoding complete.");

    // 6. Upload HLS Artifacts
    const hlsBaseDir = `reels-hls/${userId}/${videoId}/`;
    const files = fs.readdirSync(tempDir);
    
    await Promise.all(files.map(file => {
      return bucket.upload(path.join(tempDir, file), {
        destination: hlsBaseDir + file,
        metadata: { contentType: file.endsWith(".m3u8") ? "application/x-mpegURL" : "video/MP2T" }
      });
    }));

    // Upload Thumbnail
    const thumbDestination = `reels-thumbnails/${userId}/${videoId}.jpg`;
    await bucket.upload(thumbnailPath, { destination: thumbDestination });

    // 7. Update Firestore
    const masterPlaylistUrl = `https://firebasestorage.googleapis.com/v0/b/${fileBucket}/o/${encodeURIComponent(hlsBaseDir + "master.m3u8")}?alt=media`;
    const thumbUrl = `https://firebasestorage.googleapis.com/v0/b/${fileBucket}/o/${encodeURIComponent(thumbDestination)}?alt=media`;

    await reelDocRef.update({
      hlsUrl: masterPlaylistUrl,
      thumbnailUrl: thumbUrl,
      duration: Math.round(duration),
      status: "ready",
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // 8. Final Cleanup: Delete source MP4 to save storage costs
    await bucket.file(filePath).delete();
    console.log("Source purged. Reel optimized for delivery.");

  } catch (error) {
    console.error("Transcoding Error:", error);
    await reelDocRef.update({ status: "error", error: error.message });
  } finally {
    // Cleanup local tmp files
    if (fs.existsSync(localFilePath)) fs.unlinkSync(localFilePath);
    if (fs.existsSync(thumbnailPath)) fs.unlinkSync(thumbnailPath);
    if (fs.existsSync(tempDir)) {
      const files = fs.readdirSync(tempDir);
      files.forEach(f => fs.unlinkSync(path.join(tempDir, f)));
      fs.rmdirSync(tempDir);
    }
  }
});
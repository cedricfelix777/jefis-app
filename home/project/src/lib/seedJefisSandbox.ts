'use client';

import { doc, writeBatch, Timestamp, Firestore, collection } from "firebase/firestore";

/**
 * @fileOverview Jefis High-Fidelity Sandbox Data Seeder.
 * Deploys the exact 14 professional records specified in the 2026 Staging Blueprint.
 * Atomically writes to: /reels_posts, /marketplace_items, /social_posts, /chats.
 */

export async function seedJefisSandboxDatabase(db: Firestore, currentUserId: string) {
  console.log("🌱 Starting Jefis High-Fidelity Sandbox Data Seeding (14 Records)...");
  const batch = writeBatch(db);

  // 1. REELS VIDEO FEED (3 Nodes - /reels_posts)
  const reels = [
    {
      reelId: "reel_001",
      sellerId: "usr_vetted_01",
      sellerHandle: "@kariakoo_steel_tz",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-welder-working-with-sparks-in-a-dark-workshop-43093-large.mp4",
      aspectRatio: 0.5625,
      caption: "Grade 60 Structural H-Beams freshly unloaded in Posta! Batch testing passed. Tap link for bulk B2B RFQs. #JefisBuild #QuantitySurveying #DarEsSalaam",
      likeCount: 142,
      commentCount: 18,
      attachedItemId: "item_steel_001",
      createdAt: Timestamp.fromDate(new Date("2026-09-02T10:00:00Z")),
      isSampleData: true,
      status: 'ready'
    },
    {
      reelId: "reel_002",
      sellerId: "usr_vetted_02",
      sellerHandle: "@msimbazi_gadgets",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-hands-of-a-man-unboxing-a-new-gadget-42867-large.mp4",
      aspectRatio: 0.5625,
      caption: "Unboxing the MacBook Pro M3 Max. Original sealed stock available now in Kariakoo shop. Direct message for price! #TechTZ #JefisMarket",
      likeCount: 389,
      commentCount: 42,
      attachedItemId: "item_mac_002",
      createdAt: Timestamp.fromDate(new Date("2026-09-02T11:00:00Z")),
      isSampleData: true,
      status: 'ready'
    },
    {
      reelId: "reel_003",
      sellerId: "usr_vetted_03",
      sellerHandle: "@tz_prime_properties",
      videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-walking-through-a-modern-office-space-42866-large.mp4",
      aspectRatio: 0.5625,
      caption: "Walkthrough of 350 sqm prime commercial floor space along Samora Avenue. Ready for office partitioning. #DarRealEstate #CommercialSpace",
      likeCount: 95,
      commentCount: 7,
      attachedItemId: "item_office_003",
      createdAt: Timestamp.fromDate(new Date("2026-09-02T12:00:00Z")),
      isSampleData: true,
      status: 'ready'
    },
  ];

  for (const reel of reels) {
    batch.set(doc(db, "reels_posts", reel.reelId), reel);
  }

  // 2. MARKETPLACE ENGINE (4 Nodes - /marketplace_items)
  const marketplaceItems = [
    {
      itemId: "item_steel_001",
      title: "High-Tensile Deformed Steel Rebars (12mm, 16mm, 20mm)",
      price: 2450000.0,
      currency: "TZS",
      unit: "Per Ton",
      category: "Building Materials",
      mediaUrls: ["https://picsum.photos/seed/steel1/800/600"],
      mediaAspectRatio: "4:3",
      location: "Posta, Dar es Salaam",
      isVerified: true,
      isPromoted: true,
      rfqEnabled: true,
      createdAt: Timestamp.fromDate(new Date("2026-09-02T09:00:00Z")),
      isSampleData: true,
      userId: "usr_vetted_01"
    },
    {
      itemId: "item_cat_d8",
      title: "Caterpillar D8T Dozer (2020 Model, Low Engine Hours)",
      price: 385000000.0,
      currency: "TZS",
      unit: "Unit",
      category: "Heavy Machinery",
      mediaUrls: ["https://picsum.photos/seed/dozer1/800/600"],
      mediaAspectRatio: "4:3",
      location: "Mikocheni, Dar es Salaam",
      isVerified: true,
      isPromoted: false,
      rfqEnabled: true,
      createdAt: Timestamp.fromDate(new Date("2026-09-02T09:30:00Z")),
      isSampleData: true,
      userId: "usr_vetted_03"
    },
    {
      itemId: "item_mac_002",
      title: "Apple MacBook Pro M3 Max - 1TB SSD Space Black",
      price: 9200000.0,
      currency: "TZS",
      unit: "Unit",
      category: "Electronics",
      mediaUrls: ["https://picsum.photos/seed/mac1/800/600"],
      mediaAspectRatio: "4:3",
      location: "Kariakoo, Dar es Salaam",
      isVerified: false,
      isPromoted: false,
      rfqEnabled: false,
      createdAt: Timestamp.fromDate(new Date("2026-09-02T10:15:00Z")),
      isSampleData: true,
      userId: "usr_vetted_02"
    },
    {
      itemId: "item_office_003",
      title: "Samora Avenue Prime Office Space (350 Sqm)",
      price: 4500000.0,
      currency: "TZS",
      unit: "Month",
      category: "Commercial Property",
      mediaUrls: ["https://picsum.photos/seed/office1/800/600"],
      mediaAspectRatio: "4:3",
      location: "Posta, Dar es Salaam",
      isVerified: true,
      isPromoted: true,
      rfqEnabled: true,
      createdAt: Timestamp.fromDate(new Date("2026-09-02T11:00:00Z")),
      isSampleData: true,
      userId: "usr_vetted_03"
    },
  ];

  for (const item of marketplaceItems) {
    batch.set(doc(db, "marketplace_items", item.itemId), item);
  }

  // 3. SOCIALIZE MODULE (4 Nodes - /social_posts)
  const socialPosts = [
    {
      postId: "post_social_001",
      author: {
        name: "Eng. Sedrick Kavishe",
        handle: "@sedrick_qs",
        avatar: "https://picsum.photos/seed/sedrick/200",
        isVerified: true,
      },
      content: "Site inspection underway along Narung'ombe Street in Kariakoo. Verifying compliance parameters, site safety buffers, and material storage efficiency. Quality assurance is key! #QuantitySurveying #SiteSupervision #KariakooBuild",
      type: "image_gallery",
      mediaUrls: ["https://picsum.photos/seed/site1/800/800", "https://picsum.photos/seed/site2/800/800"],
      reactionsCount: 84,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T10:15:00Z")),
      isSampleData: true,
      userId: "usr_vetted_01"
    },
    {
      postId: "post_social_002",
      author: {
        name: "Dar Construction Hub",
        handle: "@dar_build_hub",
        avatar: "https://picsum.photos/seed/hub/200",
        isVerified: true,
      },
      content: "Comparing material rate analysis samples for commercial foundation works in Dar es Salaam. Concrete pour starting now. #DarBuild #Construction",
      type: "image_gallery",
      mediaUrls: ["https://picsum.photos/seed/pour1/800/800"],
      reactionsCount: 52,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T11:30:00Z")),
      isSampleData: true,
      userId: "usr_vetted_03"
    },
    {
      postId: "post_social_003",
      author: {
        name: "Jefis Tech Desk",
        handle: "@jefis_official",
        avatar: "https://picsum.photos/seed/jefislogo/200",
        isVerified: true,
      },
      content: "Establish your professional identity on Jefis. The new 2026 Blueprint allows for seamless B2B RFQ transmissions directly from the Marketplace.",
      type: "framez",
      reactionsCount: 210,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T12:00:00Z")),
      isSampleData: true,
      userId: "usr_admin"
    },
    {
        postId: "post_social_004",
        author: {
          name: "Msimbazi Gadgets",
          handle: "@msimbazi_tech",
          avatar: "https://picsum.photos/seed/msimbazi/200",
          isVerified: false,
        },
        content: "New M3 Max MacBooks just landed. 💻 Pure performance node established in Kariakoo. Come test them out! #M3Max #TanzaniaTech",
        type: "image",
        mediaUrls: ["https://picsum.photos/seed/mac3/800/800"],
        reactionsCount: 45,
        timestamp: Timestamp.fromDate(new Date("2026-09-02T13:00:00Z")),
        isSampleData: true,
        userId: "usr_vetted_02"
    }
  ];

  for (const post of socialPosts) {
    batch.set(doc(db, "social_posts", post.postId), post);
  }

  // 4. MESSAGES & CHATS ENGINE (3 Nodes - /chats)
  const chats = [
    {
      chatId: "dm_chat_001",
      type: "direct",
      participants: [currentUserId, "usr_vetted_01"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_vetted_01": { displayName: "Eng. Sedrick", profilePictureUrl: "https://picsum.photos/seed/sedrick/200" }
      },
      lastMessage: "Hello, I submitted an RFQ for 15 tons of 16mm rebars. Can you confirm delivery to Posta?",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T15:00:00Z")),
      unreadCount: 1,
      isSampleData: true,
    },
    {
      chatId: "dm_chat_002",
      type: "direct",
      participants: [currentUserId, "usr_estel_system"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_estel_system": { displayName: "Estel AI", profilePictureUrl: "https://picsum.photos/seed/estel/200" }
      },
      lastMessage: "Your Investment Appraisal calculation has been saved to your local Vault.",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T14:30:00Z")),
      unreadCount: 0,
      isSampleData: true,
    },
    {
      chatId: "group_chat_001",
      type: "group",
      isGroup: true,
      groupName: "Dar Quantity Surveyors Hub",
      groupAvatar: "https://picsum.photos/seed/qs_group/200",
      participants: [currentUserId, "usr_vetted_01", "usr_vetted_02", "usr_vetted_03"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_vetted_01": { displayName: "Eng. Sedrick", profilePictureUrl: "" },
        "usr_vetted_02": { displayName: "Msimbazi Gadgets", profilePictureUrl: "" },
        "usr_vetted_03": { displayName: "Prime Props", profilePictureUrl: "" }
      },
      lastMessage: "Eng. Sedrick: Please review the updated material cost matrix.",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T15:20:00Z")),
      unreadCount: 3,
      isSampleData: true,
    },
  ];

  for (const chat of chats) {
    batch.set(doc(db, "chats", chat.chatId), chat);
  }

  // Commit the 14 Primary Documents
  await batch.commit();

  // 5. MESSAGES SUB-COLLECTIONS (Nested Sync)
  const chatMessages = [
    { chatId: "dm_chat_001", msgId: "m1", senderId: "usr_vetted_01", text: "Habari! We have received your RFQ document.", timestamp: Timestamp.fromDate(new Date("2026-09-02T14:58:00Z")) },
    { chatId: "dm_chat_001", msgId: "m2", senderId: currentUserId, text: "Hello, I submitted an RFQ for 15 tons of 16mm rebars. Can you confirm delivery to Posta?", timestamp: Timestamp.fromDate(new Date("2026-09-02T15:00:00Z")) },
    { chatId: "dm_chat_002", msgId: "m1", senderId: "usr_estel_system", text: "Welcome to Jefis! I am Estel, your intelligent platform guide. How can I assist your workflow today?", timestamp: Timestamp.fromDate(new Date("2026-09-02T14:29:00Z")) },
    { chatId: "group_chat_001", msgId: "m1", senderId: "usr_vetted_02", text: "Does anyone have current price estimates for 32.5 Grade Cement in Kariakoo?", timestamp: Timestamp.fromDate(new Date("2026-09-02T15:10:00Z")) },
    { chatId: "group_chat_001", msgId: "m2", senderId: "usr_vetted_03", text: "Current rate is around TZS 17,500 depending on batch size.", timestamp: Timestamp.fromDate(new Date("2026-09-02T15:14:00Z")) },
  ];

  const subBatch = writeBatch(db);
  for (const msg of chatMessages) {
    const msgRef = doc(db, "chats", msg.chatId, "messages", msg.msgId);
    subBatch.set(msgRef, {
      senderId: msg.senderId,
      text: msg.text,
      timestamp: msg.timestamp,
      isSampleData: true,
    });
  }

  await subBatch.commit();
  console.log("✅ Jefis Sandbox: Staging Blueprint Fully Synchronized.");
}

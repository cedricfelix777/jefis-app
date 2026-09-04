import { doc, collection, writeBatch, Timestamp, Firestore } from "firebase/firestore";

/**
 * @fileOverview Jefis High-Fidelity Sandbox Seeder.
 * Deploys the exact 2026 Staging Blueprint data for testing.
 * Automatically maps the current session UID to participant slots.
 */

export async function seedJefisSandboxDatabase(db: Firestore, currentUserId: string) {
  console.log("🌱 Starting Jefis High-Fidelity Sandbox Data Seeding...");
  const batch = writeBatch(db);

  // ---------------------------------------------------------------------------
  // 1. REELS VIDEO FEED (/reels_posts)
  // ---------------------------------------------------------------------------
  const reels = [
    {
      reelId: "reel_001",
      sellerId: "usr_vetted_01",
      sellerHandle: "@kariakoo_steel_tz",
      videoUrl: "https://assets.jefis.app/video/steel_beams_demo.mp4",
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
      videoUrl: "https://assets.jefis.app/video/macbook_m3_unboxing.mp4",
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
      videoUrl: "https://assets.jefis.app/video/commercial_space_walkthrough.mp4",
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
    const ref = doc(db, "reels_posts", reel.reelId);
    batch.set(ref, reel);
  }

  // ---------------------------------------------------------------------------
  // 2. MARKETPLACE ENGINE (/marketplace_items)
  // ---------------------------------------------------------------------------
  const marketplaceItems = [
    {
      itemId: "item_steel_001",
      title: "High-Tensile Deformed Steel Rebars (12mm, 16mm, 20mm)",
      price: 2450000.0,
      currency: "TZS",
      unit: "Per Ton",
      category: "Building Materials",
      mediaUrls: [
        "https://assets.jefis.app/img/steel_1.webp",
        "https://assets.jefis.app/img/steel_2.webp",
      ],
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
      mediaUrls: [
        "https://assets.jefis.app/img/dozer_1.webp",
        "https://assets.jefis.app/img/dozer_2.webp",
      ],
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
      title: "Apple iPhone 15 Pro Max - 256GB Natural Titanium",
      price: 3100000.0,
      currency: "TZS",
      unit: "Unit",
      category: "Electronics",
      mediaUrls: [
        "https://assets.jefis.app/img/iphone_1.webp",
        "https://assets.jefis.app/img/iphone_2.webp",
      ],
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
      itemId: "item_isuzu_tipper",
      title: "Isuzu FVR 15-Ton Tipper Truck (Excellent Condition)",
      price: 115000000.0,
      currency: "TZS",
      unit: "Unit",
      category: "Commercial Vehicles",
      mediaUrls: [
        "https://assets.jefis.app/img/tipper_1.webp",
        "https://assets.jefis.app/img/tipper_2.webp",
      ],
      mediaAspectRatio: "4:3",
      location: "Vingunguti, Dar es Salaam",
      isVerified: true,
      isPromoted: true,
      rfqEnabled: true,
      createdAt: Timestamp.fromDate(new Date("2026-09-02T11:00:00Z")),
      isSampleData: true,
      userId: "usr_vetted_01"
    },
  ];

  for (const item of marketplaceItems) {
    const ref = doc(db, "marketplace_items", item.itemId);
    batch.set(ref, item);
  }

  // ---------------------------------------------------------------------------
  // 3. SOCIALIZE MODULE (/social_posts)
  // ---------------------------------------------------------------------------
  const socialPosts = [
    {
      postId: "post_social_001",
      author: {
        name: "Eng. Sedrick Kavishe",
        handle: "@sedrick_qs",
        avatar: "https://assets.jefis.app/avatars/sedrick.webp",
        isVerified: true,
      },
      content: "Site inspection underway along Narung'ombe Street in Kariakoo. Verifying compliance parameters, site safety buffers, and material storage efficiency. Quality assurance is key! #QuantitySurveying #SiteSupervision #KariakooBuild",
      type: "image_gallery",
      mediaUrls: [
        "https://assets.jefis.app/img/site_1.webp",
        "https://assets.jefis.app/img/site_2.webp",
        "https://assets.jefis.app/img/site_3.webp",
        "https://assets.jefis.app/img/site_4.webp",
      ],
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
        avatar: "https://assets.jefis.app/avatars/hub.webp",
        isVerified: true,
      },
      content: "Comparing material rate analysis samples for commercial foundation works in Dar es Salaam. Here are four key staging photos from concrete pour to structural curing.",
      type: "image_gallery",
      mediaUrls: [
        "https://assets.jefis.app/img/pour_1.webp",
        "https://assets.jefis.app/img/pour_2.webp",
        "https://assets.jefis.app/img/pour_3.webp",
        "https://assets.jefis.app/img/pour_4.webp",
      ],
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
        avatar: "https://assets.jefis.app/avatars/jefis_logo.webp",
        isVerified: true,
      },
      content: "Tutorial: How to use the client-side Investment Appraisal Calculator in Jefis to calculate instant NPV and IRR metrics on device without server latency!",
      type: "video",
      mediaUrls: ["https://assets.jefis.app/video/appraisal_tutorial.mp4"],
      reactionsCount: 210,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T12:00:00Z")),
      isSampleData: true,
      userId: "usr_admin"
    },
    {
      postId: "post_social_004",
      author: {
        name: "Kariakoo Hardware Association",
        handle: "@kha_tz",
        avatar: "https://assets.jefis.app/avatars/kha.webp",
        isVerified: true,
      },
      content: "Photos from today's merchant meeting at Kariakoo Market. Discussing new escrow wager safeguards and streamlined delivery networks.",
      type: "image_gallery",
      mediaUrls: [
        "https://assets.jefis.app/img/meeting_1.webp",
        "https://assets.jefis.app/img/meeting_2.webp",
        "https://assets.jefis.app/img/meeting_3.webp",
      ],
      reactionsCount: 67,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T13:45:00Z")),
      isSampleData: true,
      userId: "usr_vetted_01"
    },
    {
      postId: "post_social_005",
      author: {
        name: "Estel AI Assistant",
        handle: "@estel_ai",
        avatar: "https://assets.jefis.app/avatars/estel.webp",
        isVerified: true,
      },
      content: "Here are 3 generated architectural visual drafts created using GenKit API routines for smart city planning.",
      type: "image_gallery",
      mediaUrls: [
        "https://assets.jefis.app/img/ai_render_1.webp",
        "https://assets.jefis.app/img/ai_render_2.webp",
        "https://assets.jefis.app/img/ai_render_3.webp",
      ],
      reactionsCount: 115,
      timestamp: Timestamp.fromDate(new Date("2026-09-02T14:10:00Z")),
      isSampleData: true,
      userId: "usr_estel_system"
    },
  ];

  for (const post of socialPosts) {
    const ref = doc(db, "social_posts", post.postId);
    batch.set(ref, post);
  }

  // ---------------------------------------------------------------------------
  // 4. MESSAGES & CHATS ENGINE (/chats)
  // ---------------------------------------------------------------------------
  const chats = [
    {
      chatId: "dm_chat_001",
      type: "private",
      participants: [currentUserId, "usr_vetted_01"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_vetted_01": { displayName: "Eng. Sedrick", profilePictureUrl: "https://assets.jefis.app/avatars/sedrick.webp" }
      },
      lastMessage: "Hello, I submitted an RFQ for 15 tons of 16mm rebars. Can you confirm delivery to Posta?",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T15:00:00Z")),
      unreadCount: 1,
      isSampleData: true,
    },
    {
      chatId: "dm_chat_002",
      type: "private",
      participants: [currentUserId, "usr_estel_system"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_estel_system": { displayName: "Estel AI", profilePictureUrl: "https://assets.jefis.app/avatars/estel.webp" }
      },
      lastMessage: "Your Investment Appraisal calculation has been saved to your local Vault.",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T14:30:00Z")),
      unreadCount: 0,
      isSampleData: true,
    },
    {
      chatId: "group_chat_001",
      isGroup: true,
      type: "public",
      groupName: "Dar Quantity Surveyors & Contractors Hub",
      groupAvatar: "https://assets.jefis.app/avatars/qs_group.webp",
      participants: [currentUserId, "usr_vetted_01", "usr_vetted_02", "usr_vetted_03"],
      participantDetails: {
        [currentUserId]: { displayName: "You", profilePictureUrl: "" },
        "usr_vetted_01": { displayName: "Eng. Sedrick", profilePictureUrl: "https://assets.jefis.app/avatars/sedrick.webp" },
        "usr_vetted_02": { displayName: "Msimbazi Gadgets", profilePictureUrl: "" },
        "usr_vetted_03": { displayName: "Prime Props", profilePictureUrl: "" }
      },
      lastMessage: "Eng. Sedrick: Please review the updated material cost matrix uploaded in the Command Center drawer.",
      lastMessageTimestamp: Timestamp.fromDate(new Date("2026-09-02T15:20:00Z")),
      unreadCount: 3,
      isSampleData: true,
    },
  ];

  for (const chat of chats) {
    const ref = doc(db, "chats", chat.chatId);
    batch.set(ref, chat);
  }

  // Commit all primary sets
  await batch.commit();

  // ---------------------------------------------------------------------------
  // 5. SEED MESSAGES SUB-COLLECTIONS
  // ---------------------------------------------------------------------------
  const chatMessages = [
    {
      chatId: "dm_chat_001",
      msgId: "m1",
      senderId: "usr_vetted_01",
      text: "Habari! We have received your RFQ document.",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T14:58:00Z")),
    },
    {
      chatId: "dm_chat_001",
      msgId: "m2",
      senderId: currentUserId,
      text: "Hello, I submitted an RFQ for 15 tons of 16mm rebars. Can you confirm delivery to Posta?",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T15:00:00Z")),
    },
    {
      chatId: "dm_chat_002",
      msgId: "m1",
      senderId: "usr_estel_system",
      text: "Welcome to Jefis! I am Estel, your intelligent platform guide. How can I assist your workflow today?",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T14:29:00Z")),
    },
    {
      chatId: "dm_chat_002",
      msgId: "m2",
      senderId: "usr_estel_system",
      text: "Your Investment Appraisal calculation has been saved to your local Vault.",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T14:30:00Z")),
    },
    {
      chatId: "group_chat_001",
      msgId: "m1",
      senderId: "usr_vetted_02",
      text: "Does anyone have current price estimates for 32.5 Grade Cement per bag in Kariakoo?",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T15:10:00Z")),
    },
    {
      chatId: "group_chat_001",
      msgId: "m2",
      senderId: "usr_vetted_03",
      text: "Current rate is around TZS 17,500 to TZS 18,000 depending on batch size.",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T15:14:00Z")),
    },
    {
      chatId: "group_chat_001",
      msgId: "m3",
      senderId: currentUserId,
      text: "Please review the updated material cost matrix uploaded in the Command Center drawer.",
      timestamp: Timestamp.fromDate(new Date("2026-09-02T15:20:00Z")),
    },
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
  console.log("✅ Jefis Sandbox Data Seeding Complete!");
}

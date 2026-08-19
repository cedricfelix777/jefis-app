# 31 | Central Creation Portal (Publish Hub Spec)

This document provides the exhaustive specification for the Jefis Creation Portal, the high-velocity node responsible for all user-generated content and business listings.

## 1. PRESENCE & TRIGGER LOCATIONS
The portal is accessible via three distinct tactical coordinates:
• **Central Navigation FAB**: A primary elevated `#D9480F` pill button anchored at the center of the global Bottom Navigation Bar.
• **Contextual Triggers**: Iconic top-right `+` action nodes displayed on the Market Feed, Socialize Hub, and User Profile views.
• **Page Overlay Behavior**: The portal launches as a full-screen blurred modal overlay (`backdrop-blur-md bg-black/80`). Standard bars are unmounted to ensure total focus on creation.

## 2. CREATION HUB ACTION NODES (2x2 GRID)
The landing interface presents a high-fidelity 2x2 grid of strategic action nodes:

1.  **Create Market Listing**:
    • **Logic**: Opens the multi-category listing wizard.
    • **Handshake**: Initializes a new document in the `listings` collection.
2.  **Post Social Content / Reel**:
    • **Logic**: Opens the full-screen media recorder/uploader sheet.
    • **Handshake**: Differentiates between ephemeral `stories` (24h) and permanent `socialPosts` or `reels`.
3.  **Host Live Video Auction**:
    • **Logic**: Opens the LiveKit broadcast setup sheet.
    • **Parameters**: Starting bid amount, increment step, and session timer rules (15m to 2h).
4.  **Post Job Vacancy**:
    • **Logic**: Opens the recruitment portal entry form.
    • **Parameters**: Job headline, company name, eligibility criteria, and mandatory document requirements (CV/Portfolio).

## 3. CATEGORY CATALOG TAXONOMY
Every market listing requires selection from one of 4 primary categories, which dynamically renders specific attribute nodes:

### A. Life & Events
• **Sub-parts**: Tickets, Celebrations, Personal Announcements, Community Meets.
• **Custom Inputs**:
  - `dateTime`: Integrated date-time picker node.
  - `venue`: Geographic coordinate or venue name.
  - `ticketQty`: Integer-based inventory node.
  - `seatConfig`: Text-based alphanumeric seating identification.

### B. Trade & Services
• **Sub-parts**: Professional Services, Freelance Tasks, Repair & Maintenance.
• **Custom Inputs**:
  - `serviceRate`: Numeric input (`font-mono`) with toggle for `/hour` or `fixed`.
  - `availability`: Segmented schedule selector (Weekdays, Weekends, 24/7).
  - `portfolioSlot`: File attachment node for professional credentials (PDF).

### C. Fashion & Home
• **Sub-parts**: Apparel, Footwear, Furniture, Home Decor, Beauty.
• **Custom Inputs**:
  - `sizeSelector`: Tailored chips based on item (XS-XXL or EU 36-45).
  - `conditionNode`: Segmented picker (New, Used - Excellent, Used - Fair).
  - `material`: Text input for fabric/build identity.

### D. Electronics & Motors
• **Sub-parts**: Mobiles & Gadgets, Computing, Vehicles, Auto Parts.
• **Custom Inputs**:
  - `techSpecs`: Specialized inputs for RAM, Storage, and Processor.
  - `motorMetrics`: Mileage (KM), Year, and Transmission (Auto/Manual).
  - `warrantyNode`: Boolean switch with duration text field.

## 4. UI/UX FORM ARCHITECTURE
• **Visual Styling**: Strictly enforces the Jefis DNA—`font-sans` for headers, `font-mono` for price/numeric values, and `#D9480F` Deep Orange for primary toggles and buttons.
• **Dynamic Field Rendering**: Selecting a category instantly animates in specific attribute fields using smooth accordion motion without re-rendering the base form, maintaining 60FPS fluid motion.
• **Media Upload Strip**: A horizontal scrollable thumbnail bar at the top of forms.
  - **Features**: Progress rings during upload, 1-tap `X` delete overlays, and optional image editor launch.
  - **Validation**: Strict 5MB per file ceiling; automatic JPEG conversion node.
• **Submit Action**: A sticky bottom `rounded-full` "Publish Now" button.
  - **Behavior**: Exhibits a `Loader2` spinner state during cloud sync; transitions to a "Success Pulse" before auto-routing the user to their new listing node.

## 5. HARDWARE RECOVERY
• **Memory Flush**: Closing the portal or successfully publishing must trigger `media.dispose()` and clear all local blob URL caches to prevent RAM fragmentation on low-tier mobile hardware.
# 19 | Estel AI: Intelligence Core Specification

## 1. PERSONA NODE
- **Identity**: Estel (Intelligent Ecosystem Brain).
- **Tone**: Succinct, professional, modern, helpful.
- **Constraints**: Responses must be < 3 sentences. Must reference "Jefis Catalog" for products.

## 2. INTELLIGENCE ORCHESTRATION
- **Model**: Gemini 3.1 Flash-Lite (Low Latency).
- **Prompt Injection**: "You are Estel. You manage the Jefis Ecosystem. If a user asks for products, use queryProductDatabase. Be direct."
- **Input Ceiling**: 2000 characters (approx. 500 tokens).

## 3. INTERFACE & BEHAVIOR
- **Visual Trigger**: Floating Action Button (FAB) with `Zap` icon.
- **Pulse State**: Subtle opacity pulse (0.4 to 1.0) when idle.
- **Unmount Protocol**: Force unmount in Reels to save GPU for video.
- **Chat Node**: Slide-up panel with 48px radius. Text bubbles use primary orange (#D9480F) for user, Zinc (#18181B) for Estel.

## 4. RESPONSE CARDS
- **Product Card**: Image, Price, Link to detail page.
- **Action Card**: Deep-link to Lifestyle tools (e.g., "Open Budget Ledger").
- **Safety Card**: Integrated report button for flagged content.
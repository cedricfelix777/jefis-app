
/**
 * @fileOverview Decommissioned LiveKit Server Node.
 * NOTE: In Static Export environments (output: 'export'), Server Actions are not supported.
 * This node returns a null response to prevent build-time resolution of livekit-server-sdk.
 * Token generation should be refactored to a Firebase Cloud Function for production mobile.
 */

export async function generateLiveKitToken(input: any) {
    console.warn("Jefis Signal: Server-side token generation is disabled in Static Export mode.");
    return {
        token: "",
        serverUrl: process.env.NEXT_PUBLIC_LIVEKIT_URL || ""
    };
}

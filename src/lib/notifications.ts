"use client";

/**
 * @fileOverview Universal Notification Trigger for Jefis.
 * Bridges client-side interaction nodes with the FCM Distribution API.
 */

interface NotificationPayload {
  receiverId: string;
  title: string;
  body: string;
  icon?: string;
  data?: Record<string, string>;
}

export async function triggerNotification(payload: NotificationPayload) {
  try {
    const response = await fetch('/api/send-notification', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();
    return result.success;
  } catch (error) {
    console.warn("Notification Node Dispatch Failed:", error);
    return false;
  }
}

// Helper functions for push notifications

// Check if push notifications are supported
export function isPushNotificationSupported() {
  return "serviceWorker" in navigator && "PushManager" in window;
}

// Request permission for push notifications
export async function requestNotificationPermission() {
  if (!isPushNotificationSupported()) {
    return { permission: "denied", subscription: null };
  }

  try {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      const subscription = await subscribeToPushNotifications();
      return { permission, subscription };
    }

    return { permission, subscription: null };
  } catch (error) {
    console.error("Error requesting notification permission:", error);
    return { permission: "denied", subscription: null };
  }
}

// Subscribe to push notifications
export async function subscribeToPushNotifications() {
  try {
    const registration = await navigator.serviceWorker.ready;

    // Get the server's public key
    const response = await fetch("/api/push/vapid-public-key");
    const { publicKey } = await response.json();

    // Subscribe the user
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    });

    // Send the subscription to the server
    await fetch("/api/push/subscribe", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ subscription }),
    });

    return subscription;
  } catch (error) {
    console.error("Error subscribing to push notifications:", error);
    return null;
  }
}

// Unsubscribe from push notifications
export async function unsubscribeFromPushNotifications() {
  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (subscription) {
      // Notify the server
      await fetch("/api/push/unsubscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subscription }),
      });

      // Unsubscribe locally
      await subscription.unsubscribe();
      return true;
    }

    return false;
  } catch (error) {
    console.error("Error unsubscribing from push notifications:", error);
    return false;
  }
}

// Check if the user is subscribed to push notifications
export async function isSubscribedToPushNotifications() {
  if (!isPushNotificationSupported()) {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    return !!subscription;
  } catch (error) {
    console.error("Error checking push subscription:", error);
    return false;
  }
}

// Helper function to convert base64 to Uint8Array
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }

  return outputArray;
}

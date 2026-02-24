"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useAuth } from "@/lib/auth-provider"
import {
  isPushNotificationSupported,
  requestNotificationPermission,
  isSubscribedToPushNotifications,
  unsubscribeFromPushNotifications,
} from "@/lib/push-notifications"

interface NotificationContextType {
  isSupported: boolean
  permission: NotificationPermission
  isSubscribed: boolean
  subscribe: () => Promise<boolean>
  unsubscribe: () => Promise<boolean>
  sendNotification: (options: NotificationOptions) => Promise<boolean>
}

interface NotificationOptions {
  title: string
  body: string
  icon?: string
  data?: any
  userId?: string
  topic?: string
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined)

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [isSupported, setIsSupported] = useState(false)
  const [permission, setPermission] = useState<NotificationPermission>("default")
  const [isSubscribed, setIsSubscribed] = useState(false)

  // Check if push notifications are supported
  useEffect(() => {
    const supported = isPushNotificationSupported()
    setIsSupported(supported)

    if (supported) {
      setPermission(Notification.permission)

      // Check if already subscribed
      isSubscribedToPushNotifications().then((subscribed) => {
        setIsSubscribed(subscribed)
      })
    }
  }, [])

  // Subscribe to push notifications
  const subscribe = async () => {
    if (!isSupported) return false

    try {
      const { permission, subscription } = await requestNotificationPermission()
      setPermission(permission)

      if (permission === "granted" && subscription) {
        // Send user ID to server if logged in
        if (user) {
          await fetch("/api/push/subscribe", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              subscription,
              userId: user.id,
            }),
          })
        }

        setIsSubscribed(true)
        return true
      }

      return false
    } catch (error) {
      console.error("Error subscribing to notifications:", error)
      return false
    }
  }

  // Unsubscribe from push notifications
  const unsubscribe = async () => {
    if (!isSupported) return false

    try {
      const result = await unsubscribeFromPushNotifications()
      setIsSubscribed(!result)
      return result
    } catch (error) {
      console.error("Error unsubscribing from notifications:", error)
      return false
    }
  }

  // Send a notification
  const sendNotification = async (options: NotificationOptions) => {
    try {
      const response = await fetch("/api/push/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(options),
      })

      const result = await response.json()
      return result.success
    } catch (error) {
      console.error("Error sending notification:", error)
      return false
    }
  }

  return (
    <NotificationContext.Provider
      value={{
        isSupported,
        permission,
        isSubscribed,
        subscribe,
        unsubscribe,
        sendNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  const context = useContext(NotificationContext)
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider")
  }
  return context
}

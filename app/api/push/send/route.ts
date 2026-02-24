import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import webpush from "web-push"

// In a real app, you would store these keys securely
// For demo purposes, we're using hardcoded values
const VAPID_PUBLIC_KEY = "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U"
const VAPID_PRIVATE_KEY = "3KzvKasA2SoCxsp0iIG_o9B0Ozvl1XDwI63JRKNIWBM"

// Reference to the same subscriptions map used in subscribe route
// In a real app, this would be a database
const subscriptions = new Map()

// Configure web-push with VAPID keys
webpush.setVapidDetails("mailto:support@fermata.app", VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY)

export async function POST(req: NextRequest) {
  try {
    const { title, body, icon, data, userId, topic } = await req.json()

    if (!title || !body) {
      return NextResponse.json({ error: "Title and body are required" }, { status: 400 })
    }

    const notification = {
      title,
      body,
      icon: icon || "/images/fermata-logo.png",
      data: data || {},
      timestamp: new Date().toISOString(),
    }

    let targetSubscriptions = []

    // Determine which subscriptions to send to
    if (userId) {
      // Send to a specific user
      targetSubscriptions = Array.from(subscriptions.values())
        .filter((sub) => sub.userId === userId)
        .map((sub) => sub.subscription)
    } else if (topic) {
      // Send to subscribers of a specific topic
      targetSubscriptions = Array.from(subscriptions.values())
        .filter((sub) => sub.topics?.includes(topic))
        .map((sub) => sub.subscription)
    } else {
      // Send to all subscriptions
      targetSubscriptions = Array.from(subscriptions.values()).map((sub) => sub.subscription)
    }

    if (targetSubscriptions.length === 0) {
      return NextResponse.json({ error: "No matching subscriptions found" }, { status: 404 })
    }

    // Send notifications
    const results = await Promise.allSettled(
      targetSubscriptions.map((subscription) => webpush.sendNotification(subscription, JSON.stringify(notification))),
    )

    // Count successes and failures
    const succeeded = results.filter((r) => r.status === "fulfilled").length
    const failed = results.filter((r) => r.status === "rejected").length

    return NextResponse.json({
      success: true,
      sent: succeeded,
      failed,
      total: targetSubscriptions.length,
    })
  } catch (error) {
    console.error("Error sending push notifications:", error)
    return NextResponse.json({ error: "Failed to send notifications" }, { status: 500 })
  }
}

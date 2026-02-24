import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// In a real app, you would store subscriptions in a database
const subscriptions = new Map()

export async function POST(req: NextRequest) {
  try {
    const { subscription, userId } = await req.json()

    if (!subscription) {
      return NextResponse.json({ error: "No subscription data provided" }, { status: 400 })
    }

    // Store the subscription with the user ID if provided
    const subscriptionId = subscription.endpoint
    subscriptions.set(subscriptionId, {
      subscription,
      userId,
      createdAt: new Date().toISOString(),
    })

    console.log(`Subscription stored: ${subscriptionId}`)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error storing push subscription:", error)
    return NextResponse.json({ error: "Failed to store subscription" }, { status: 500 })
  }
}

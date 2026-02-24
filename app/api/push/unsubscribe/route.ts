import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Reference to the same subscriptions map used in subscribe route
// In a real app, this would be a database
const subscriptions = new Map()

export async function POST(req: NextRequest) {
  try {
    const { subscription } = await req.json()

    if (!subscription || !subscription.endpoint) {
      return NextResponse.json({ error: "Invalid subscription data" }, { status: 400 })
    }

    // Remove the subscription
    const subscriptionId = subscription.endpoint
    const removed = subscriptions.delete(subscriptionId)

    if (removed) {
      console.log(`Subscription removed: ${subscriptionId}`)
      return NextResponse.json({ success: true })
    } else {
      return NextResponse.json({ error: "Subscription not found" }, { status: 404 })
    }
  } catch (error) {
    console.error("Error removing push subscription:", error)
    return NextResponse.json({ error: "Failed to remove subscription" }, { status: 500 })
  }
}

import type { NextRequest } from "next/server"
import { WebSocketServer } from "ws"

// Store for active WebSocket connections
const clients = new Map()

// Initialize WebSocket server (only once)
let wss: WebSocketServer

if (!wss && typeof process !== "undefined") {
  wss = new WebSocketServer({ noServer: true })

  wss.on("connection", (ws, request, user) => {
    // Store client connection with user info
    const clientId = user?.id || `anonymous-${Date.now()}`
    clients.set(clientId, { ws, user })

    console.log(`WebSocket client connected: ${clientId}`)

    // Handle messages from client
    ws.on("message", (message) => {
      try {
        const parsedMessage = JSON.parse(message.toString())
        handleWebSocketMessage(parsedMessage, clientId)
      } catch (error) {
        console.error("Error parsing WebSocket message:", error)
      }
    })

    // Handle client disconnection
    ws.on("close", () => {
      clients.delete(clientId)
      console.log(`WebSocket client disconnected: ${clientId}`)
    })

    // Send welcome message
    ws.send(
      JSON.stringify({
        event: "connection:established",
        data: { clientId },
      }),
    )
  })
}

// Handle WebSocket messages
function handleWebSocketMessage(message, senderId) {
  const { event, data } = message

  switch (event) {
    case "auth":
      // Authenticate user with token
      // In a real implementation, you would verify the token
      console.log("Client authenticated:", senderId)
      break

    case "trip:location:update":
      // Broadcast trip location update to relevant clients
      broadcastTripLocation(data)
      break

    case "subscribe:trip":
      // Subscribe client to trip updates
      const client = clients.get(senderId)
      if (client) {
        client.subscribedTrips = client.subscribedTrips || []
        client.subscribedTrips.push(data.tripId)
        console.log(`Client ${senderId} subscribed to trip ${data.tripId}`)
      }
      break

    default:
      console.log(`Unknown event: ${event}`)
  }
}

// Broadcast trip location to relevant clients
function broadcastTripLocation(data) {
  const { tripId, latitude, longitude } = data

  // Send to all clients subscribed to this trip
  clients.forEach((client, clientId) => {
    if (client.subscribedTrips?.includes(tripId) || client.user?.role === "ADMIN") {
      client.ws.send(
        JSON.stringify({
          event: `trip:location:${tripId}`,
          data: { tripId, latitude, longitude },
        }),
      )
    }
  })
}

export async function GET(req: NextRequest) {
  // This route handler is needed to upgrade the connection to WebSocket
  // The actual WebSocket handling is done by the server.js custom server
  return new Response("WebSocket endpoint", { status: 101 })
}

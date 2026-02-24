"use client"

import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { useAuth } from "@/lib/auth-provider"

interface WebSocketContextType {
  socket: WebSocket | null
  isConnected: boolean
  sendMessage: (event: string, data: any) => void
  subscribe: (event: string, callback: (data: any) => void) => () => void
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined)

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [socket, setSocket] = useState<WebSocket | null>(null)
  const [isConnected, setIsConnected] = useState(false)
  const [eventListeners, setEventListeners] = useState<Record<string, Array<(data: any) => void>>>({})

  useEffect(() => {
    if (!user) return

    // Create WebSocket connection
    const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:"
    const wsUrl = `${wsProtocol}//${window.location.host}/api/ws`
    const ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log("WebSocket connected")
      setIsConnected(true)

      // Authenticate the connection
      ws.send(
        JSON.stringify({
          event: "auth",
          data: {
            token: localStorage.getItem("token") || "",
          },
        }),
      )
    }

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data)
        const { event: eventName, data } = message

        // Call all registered callbacks for this event
        if (eventListeners[eventName]) {
          eventListeners[eventName].forEach((callback) => callback(data))
        }
      } catch (error) {
        console.error("Error parsing WebSocket message:", error)
      }
    }

    ws.onerror = (error) => {
      console.error("WebSocket error:", error)
    }

    ws.onclose = () => {
      console.log("WebSocket disconnected")
      setIsConnected(false)
    }

    setSocket(ws)

    // Cleanup on unmount
    return () => {
      ws.close()
    }
  }, [user])

  // Function to send a message through the WebSocket
  const sendMessage = (event: string, data: any) => {
    if (socket && isConnected) {
      socket.send(JSON.stringify({ event, data }))
    } else {
      console.warn("WebSocket not connected, cannot send message")
    }
  }

  // Function to subscribe to an event
  const subscribe = (event: string, callback: (data: any) => void) => {
    setEventListeners((prev) => ({
      ...prev,
      [event]: [...(prev[event] || []), callback],
    }))

    // Return unsubscribe function
    return () => {
      setEventListeners((prev) => ({
        ...prev,
        [event]: prev[event]?.filter((cb) => cb !== callback) || [],
      }))
    }
  }

  return (
    <WebSocketContext.Provider value={{ socket, isConnected, sendMessage, subscribe }}>
      {children}
    </WebSocketContext.Provider>
  )
}

export const useWebSocket = () => {
  const context = useContext(WebSocketContext)
  if (context === undefined) {
    throw new Error("useWebSocket must be used within a WebSocketProvider")
  }
  return context
}

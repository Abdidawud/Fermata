import { NextResponse } from "next/server"

// In a real app, you would store these keys securely
// For demo purposes, we're using hardcoded values
const VAPID_PUBLIC_KEY = "BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U"

export async function GET() {
  return NextResponse.json({ publicKey: VAPID_PUBLIC_KEY })
}

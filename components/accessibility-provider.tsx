"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

type FontSize = "normal" | "large" | "xl"
type ContrastMode = "normal" | "high"
type AnimationMode = "normal" | "reduced" | "disabled"

interface AccessibilityContextType {
  fontSize: FontSize
  setFontSize: (size: FontSize) => void
  contrastMode: ContrastMode
  setContrastMode: (mode: ContrastMode) => void
  animationMode: AnimationMode
  setAnimationMode: (mode: AnimationMode) => void
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined)

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [fontSize, setFontSizeState] = useState<FontSize>("normal")
  const [contrastMode, setContrastModeState] = useState<ContrastMode>("normal")
  const [animationMode, setAnimationModeState] = useState<AnimationMode>("normal")

  // Initialize from localStorage
  useEffect(() => {
    const storedFontSize = localStorage.getItem("fermata-font-size") as FontSize
    const storedContrastMode = localStorage.getItem("fermata-contrast-mode") as ContrastMode
    const storedAnimationMode = localStorage.getItem("fermata-animation-mode") as AnimationMode

    if (storedFontSize) setFontSizeState(storedFontSize)
    if (storedContrastMode) setContrastModeState(storedContrastMode)
    if (storedAnimationMode) setAnimationModeState(storedAnimationMode)
  }, [])

  // Update font size
  const setFontSize = (size: FontSize) => {
    setFontSizeState(size)
    localStorage.setItem("fermata-font-size", size)

    // Apply font size to body
    document.body.classList.remove("text-size-large", "text-size-xl")
    if (size === "large") document.body.classList.add("text-size-large")
    if (size === "xl") document.body.classList.add("text-size-xl")
  }

  // Update contrast mode
  const setContrastMode = (mode: ContrastMode) => {
    setContrastModeState(mode)
    localStorage.setItem("fermata-contrast-mode", mode)

    // Apply contrast mode to body
    if (mode === "high") {
      document.body.classList.add("high-contrast")
    } else {
      document.body.classList.remove("high-contrast")
    }
  }

  // Update animation mode
  const setAnimationMode = (mode: AnimationMode) => {
    setAnimationModeState(mode)
    localStorage.setItem("fermata-animation-mode", mode)

    // Apply animation mode to body
    document.body.classList.remove("reduce-motion", "disable-motion")
    if (mode === "reduced") document.body.classList.add("reduce-motion")
    if (mode === "disabled") {
      document.body.classList.add("reduce-motion")
      document.body.classList.add("disable-motion")
    }
  }

  // Apply settings on initial load
  useEffect(() => {
    // Apply font size
    if (fontSize === "large") document.body.classList.add("text-size-large")
    if (fontSize === "xl") document.body.classList.add("text-size-xl")

    // Apply contrast mode
    if (contrastMode === "high") document.body.classList.add("high-contrast")

    // Apply animation mode
    if (animationMode === "reduced") document.body.classList.add("reduce-motion")
    if (animationMode === "disabled") {
      document.body.classList.add("reduce-motion")
      document.body.classList.add("disable-motion")
    }
  }, [fontSize, contrastMode, animationMode])

  return (
    <AccessibilityContext.Provider
      value={{
        fontSize,
        setFontSize,
        contrastMode,
        setContrastMode,
        animationMode,
        setAnimationMode,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  )
}

export const useAccessibility = () => {
  const context = useContext(AccessibilityContext)
  if (context === undefined) {
    throw new Error("useAccessibility must be used within an AccessibilityProvider")
  }
  return context
}

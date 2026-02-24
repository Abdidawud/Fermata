"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import { getTranslation, type Language } from "@/lib/i18n/translations"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
  availableLanguages: Language[]
  isRTL: boolean
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en")
  const [isRTL, setIsRTL] = useState(false)
  const availableLanguages: Language[] = ["en", "am", "fr", "ar"]

  // Initialize language from localStorage or browser preference
  useEffect(() => {
    const storedLanguage = localStorage.getItem("fermata-language") as Language

    if (storedLanguage && availableLanguages.includes(storedLanguage)) {
      setLanguageState(storedLanguage)
      setIsRTL(storedLanguage === "ar")
    } else {
      // Try to detect browser language
      const browserLang = navigator.language.split("-")[0] as Language
      if (availableLanguages.includes(browserLang)) {
        setLanguageState(browserLang)
        setIsRTL(browserLang === "ar")
      }
    }
  }, [])

  // Update language and store in localStorage
  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
    localStorage.setItem("fermata-language", lang)

    // Update HTML lang attribute
    document.documentElement.lang = lang

    // Update text direction for RTL languages
    const isRtl = lang === "ar"
    setIsRTL(isRtl)
    document.documentElement.dir = isRtl ? "rtl" : "ltr"

    // Add or remove RTL class to body for global styling
    if (isRtl) {
      document.body.classList.add("rtl")
    } else {
      document.body.classList.remove("rtl")
    }
  }

  // Translation function
  const t = (key: string) => {
    return getTranslation(language, key)
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, availableLanguages, isRTL }}>
      {children}
    </LanguageContext.Provider>
  )
}

export const useTranslation = () => {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error("useTranslation must be used within a LanguageProvider")
  }
  return context
}

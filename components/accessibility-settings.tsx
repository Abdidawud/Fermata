"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/use-toast"
import { useTranslation } from "@/components/language-provider"

interface AccessibilitySettings {
  fontSize: "small" | "medium" | "large" | "xl"
  contrast: "normal" | "high"
  animations: "enabled" | "reduced" | "disabled"
  screenReader: boolean
  keyboardNavigation: boolean
}

export function AccessibilitySettings() {
  const { toast } = useToast()
  const { t } = useTranslation()
  const [settings, setSettings] = useState<AccessibilitySettings>({
    fontSize: "medium",
    contrast: "normal",
    animations: "enabled",
    screenReader: false,
    keyboardNavigation: true,
  })

  // Load saved settings on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem("fermata-accessibility")
    if (savedSettings) {
      try {
        setSettings(JSON.parse(savedSettings))
      } catch (error) {
        console.error("Error parsing saved accessibility settings:", error)
      }
    }
  }, [])

  // Apply settings to the document
  useEffect(() => {
    // Font size
    document.documentElement.classList.remove("text-sm", "text-base", "text-lg", "text-xl")
    switch (settings.fontSize) {
      case "small":
        document.documentElement.classList.add("text-sm")
        break
      case "medium":
        document.documentElement.classList.add("text-base")
        break
      case "large":
        document.documentElement.classList.add("text-lg")
        break
      case "xl":
        document.documentElement.classList.add("text-xl")
        break
    }

    // Contrast
    if (settings.contrast === "high") {
      document.documentElement.classList.add("high-contrast")
    } else {
      document.documentElement.classList.remove("high-contrast")
    }

    // Animations
    document.documentElement.classList.remove("reduce-motion", "disable-animations")
    switch (settings.animations) {
      case "reduced":
        document.documentElement.classList.add("reduce-motion")
        break
      case "disabled":
        document.documentElement.classList.add("disable-animations")
        break
    }

    // Screen reader
    if (settings.screenReader) {
      document.documentElement.setAttribute("role", "application")
    } else {
      document.documentElement.removeAttribute("role")
    }

    // Keyboard navigation
    if (settings.keyboardNavigation) {
      document.documentElement.classList.add("keyboard-nav")
    } else {
      document.documentElement.classList.remove("keyboard-nav")
    }
  }, [settings])

  const handleSave = () => {
    localStorage.setItem("fermata-accessibility", JSON.stringify(settings))
    toast({
      title: t("accessibility.settings_saved"),
      description: t("accessibility.settings_saved_desc"),
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("accessibility.title")}</CardTitle>
        <CardDescription>{t("accessibility.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("accessibility.font_size")}</h3>
            <RadioGroup
              value={settings.fontSize}
              onValueChange={(value) => setSettings({ ...settings, fontSize: value as any })}
              className="space-y-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="small" id="font-small" />
                <Label htmlFor="font-small" className="cursor-pointer">
                  {t("accessibility.font_size_small")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="medium" id="font-medium" />
                <Label htmlFor="font-medium" className="cursor-pointer">
                  {t("accessibility.font_size_medium")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="large" id="font-large" />
                <Label htmlFor="font-large" className="cursor-pointer">
                  {t("accessibility.font_size_large")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="xl" id="font-xl" />
                <Label htmlFor="font-xl" className="cursor-pointer">
                  {t("accessibility.font_size_xl")}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-medium">{t("accessibility.contrast")}</h3>
            <RadioGroup
              value={settings.contrast}
              onValueChange={(value) => setSettings({ ...settings, contrast: value as any })}
              className="space-y-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="normal" id="contrast-normal" />
                <Label htmlFor="contrast-normal" className="cursor-pointer">
                  {t("accessibility.contrast_normal")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="high" id="contrast-high" />
                <Label htmlFor="contrast-high" className="cursor-pointer">
                  {t("accessibility.contrast_high")}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-medium">{t("accessibility.animations")}</h3>
            <RadioGroup
              value={settings.animations}
              onValueChange={(value) => setSettings({ ...settings, animations: value as any })}
              className="space-y-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="enabled" id="animations-enabled" />
                <Label htmlFor="animations-enabled" className="cursor-pointer">
                  {t("accessibility.animations_enabled")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="reduced" id="animations-reduced" />
                <Label htmlFor="animations-reduced" className="cursor-pointer">
                  {t("accessibility.animations_reduced")}
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="disabled" id="animations-disabled" />
                <Label htmlFor="animations-disabled" className="cursor-pointer">
                  {t("accessibility.animations_disabled")}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label htmlFor="screen-reader" className="cursor-pointer">
                {t("accessibility.screen_reader")}
              </Label>
              <Switch
                id="screen-reader"
                checked={settings.screenReader}
                onCheckedChange={(checked) => setSettings({ ...settings, screenReader: checked })}
              />
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="keyboard-navigation" className="cursor-pointer">
                {t("accessibility.keyboard_navigation")}
              </Label>
              <Switch
                id="keyboard-navigation"
                checked={settings.keyboardNavigation}
                onCheckedChange={(checked) => setSettings({ ...settings, keyboardNavigation: checked })}
              />
            </div>
          </div>
        </div>

        <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
          {t("common.save")}
        </Button>
      </CardContent>
    </Card>
  )
}

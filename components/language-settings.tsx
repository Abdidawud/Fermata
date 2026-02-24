"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/components/language-provider"
import { useToast } from "@/components/ui/use-toast"
import { useState } from "react"
import type { Language } from "@/lib/i18n/translations"

export function LanguageSettings() {
  const { language, setLanguage, t, availableLanguages } = useTranslation()
  const { toast } = useToast()
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(language)

  const languageNames = {
    en: t("language.english"),
    am: t("language.amharic"),
    fr: t("language.french"),
    ar: t("language.arabic"),
  }

  const handleSave = () => {
    setLanguage(selectedLanguage)
    toast({
      title: t("language.language_changed"),
      description: t("language.language_changed_desc"),
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("language.title")}</CardTitle>
        <CardDescription>{t("language.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="mb-4 text-sm font-medium">{t("language.select_language")}</h3>
            <RadioGroup
              value={selectedLanguage}
              onValueChange={(value) => setSelectedLanguage(value as Language)}
              className="space-y-3"
            >
              {availableLanguages.map((lang) => (
                <div key={lang} className="flex items-center space-x-2">
                  <RadioGroupItem value={lang} id={`language-${lang}`} />
                  <Label htmlFor={`language-${lang}`} className="cursor-pointer">
                    {languageNames[lang]}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </div>

        <Button onClick={handleSave} className="bg-blue-500 hover:bg-blue-600">
          {t("common.save")}
        </Button>
      </CardContent>
    </Card>
  )
}

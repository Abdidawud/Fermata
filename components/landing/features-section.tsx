"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, CreditCard, Bell, MapPin } from "lucide-react"
import { useTranslation } from "@/components/language-provider"

export function FeaturesSection() {
  const { t, isRTL } = useTranslation()

  const features = [
    {
      icon: <Clock className="h-12 w-12 text-primary" />,
      title: t("landing.feature_1_title"),
      description: t("landing.feature_1_desc"),
    },
    {
      icon: <MapPin className="h-12 w-12 text-primary" />,
      title: t("landing.feature_2_title"),
      description: t("landing.feature_2_desc"),
    },
    {
      icon: <Bell className="h-12 w-12 text-primary" />,
      title: t("landing.feature_3_title"),
      description: t("landing.feature_3_desc"),
    },
    {
      icon: <CreditCard className="h-12 w-12 text-primary" />,
      title: t("landing.feature_4_title"),
      description: t("landing.feature_4_desc"),
    },
  ]

  return (
    <section className="bg-muted/50 py-20">
      <div className="container">
        <div className="mx-auto mb-12 max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("landing.features_title")}</h2>
          <p className="text-lg text-muted-foreground">{t("landing.features_subtitle")}</p>
        </div>
        <div className={`grid gap-8 md:grid-cols-2 lg:grid-cols-4 ${isRTL ? "md:rtl" : ""}`}>
          {features.map((feature, index) => (
            <Card key={index} className="border-2 transition-all hover:border-primary/50 hover:shadow-md">
              <CardHeader className="pb-2">
                <div className="mb-4">{feature.icon}</div>
                <CardTitle>{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">{feature.description}</CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}

"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/components/language-provider"

export function CTASection() {
  const { t } = useTranslation()

  return (
    <section className="bg-primary/5 py-20">
      <div className="container">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="mb-4 text-3xl font-bold tracking-tight sm:text-4xl">{t("landing.cta_title")}</h2>
          <p className="mb-8 text-lg text-muted-foreground">{t("landing.cta_subtitle")}</p>
          <Link href="/auth/register">
            <Button size="lg" className="px-8">
              {t("landing.cta_button")}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}

"use client"

import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { useTranslation } from "@/components/language-provider"

export function HeroSection() {
  const { t } = useTranslation()

  return (
    <section className="relative overflow-hidden bg-background py-20 md:py-32">
      <div className="container relative z-10">
        <div className="grid gap-12 md:grid-cols-2 md:gap-8 lg:gap-16">
          <div className="flex flex-col justify-center space-y-6">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
              {t("landing.hero_title") || "Modern Public Transport for Everyone"}
            </h1>
            <p className="text-xl text-muted-foreground">
              {t("landing.hero_subtitle") ||
                "Book tickets, track vehicles, and manage your journeys with ease. The future of public transportation is here."}
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/auth/register">
                <Button size="lg">{t("auth.register")}</Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" size="lg">
                  {t("landing.learn_more") || "Learn More"}
                </Button>
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-center">
            <Image
              src="/images/hero-image.png"
              alt={t("landing.hero_image_alt") || "Fermata app on mobile devices"}
              width={600}
              height={400}
              className="rounded-lg object-cover shadow-xl"
              priority
            />
          </div>
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/20 via-background to-background"></div>
    </section>
  )
}

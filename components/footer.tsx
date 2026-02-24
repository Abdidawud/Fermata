"use client";

import Link from "next/link";
import { Logo } from "@/components/logo";
import { useTranslation } from "@/components/language-provider";

export function Footer() {
  const { t, isRTL } = useTranslation();

  return (
    <footer className="border-t bg-background">
      <div className="container py-8 md:py-12">
        <div
          className={`grid grid-cols-1 gap-8 md:grid-cols-4 ${
            isRTL ? "md:rtl" : ""
          }`}
        >
          <div className="flex flex-col gap-2">
            <Logo />
            <p className="text-sm text-muted-foreground">
              {t("footer.description") ||
                "Fermata - A digital public transport platform for passengers, drivers, and admins."}
            </p>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold">
              {t("footer.company") || "Company"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/about"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("navigation.about")}
                </Link>
              </li>
              <li>
                <Link
                  href="/careers"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.careers") || "Careers"}
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("navigation.contact")}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold">
              {t("footer.services") || "Services"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/services"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.passenger_services") || "Passenger Services"}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/driver"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.driver_services") || "Driver Services"}
                </Link>
              </li>
              <li>
                <Link
                  href="/services/business"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.business_solutions") || "Business Solutions"}
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="mb-4 text-sm font-semibold">
              {t("footer.legal") || "Legal"}
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/terms"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.terms") || "Terms of Service"}
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.privacy") || "Privacy Policy"}
                </Link>
              </li>
              <li>
                <Link
                  href="/cookies"
                  className="text-muted-foreground hover:text-foreground"
                >
                  {t("footer.cookies") || "Cookie Policy"}
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-8 border-t pt-8 text-center text-sm text-muted-foreground">
          <p>
            {t("footer.copyright") ||
              `© ${new Date().getFullYear()} Fermata. All rights reserved.`}
          </p>
        </div>
      </div>
    </footer>
  );
}

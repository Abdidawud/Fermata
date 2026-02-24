"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Logo } from "@/components/logo"
import { useAuth } from "@/lib/auth-provider"
import { UserNav } from "@/components/user-nav"
import { LanguageSelector } from "@/components/language-selector"
import { useTranslation } from "@/components/language-provider"

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const { user, isLoading } = useAuth()
  const { t } = useTranslation()

  // Close mobile menu when route changes
  useEffect(() => {
    setIsOpen(false)
  }, [pathname])

  const navItems = [
    { name: t("navigation.home"), href: "/" },
    { name: t("navigation.about"), href: "/about" },
    { name: t("navigation.services"), href: "/services" },
    { name: t("navigation.contact"), href: "/contact" },
  ]

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-2">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[400px]">
              <div className="flex flex-col gap-6 py-6">
                <Logo />
                <nav className="flex flex-col gap-4">
                  {navItems.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className="text-lg font-medium transition-colors hover:text-primary"
                    >
                      {item.name}
                    </Link>
                  ))}
                  {!user && !isLoading && (
                    <>
                      <Link href="/auth/login">
                        <Button variant="ghost" className="w-full justify-start px-2">
                          {t("auth.login")}
                        </Button>
                      </Link>
                      <Link href="/auth/register">
                        <Button className="w-full">{t("auth.register")}</Button>
                      </Link>
                    </>
                  )}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
          <Link href="/" className="flex items-center gap-2">
            <Logo />
            <span className="hidden font-bold md:inline-block">{t("common.app_name")}</span>
          </Link>
        </div>
        <nav className="hidden md:flex md:items-center md:gap-6">
          {navItems.map((item) => (
            <Link key={item.name} href={item.href} className="text-sm font-medium transition-colors hover:text-primary">
              {item.name}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSelector />
          <ThemeToggle />
          {!user && !isLoading ? (
            <div className="hidden md:flex md:items-center md:gap-2">
              <Link href="/auth/login">
                <Button variant="ghost">{t("auth.login")}</Button>
              </Link>
              <Link href="/auth/register">
                <Button>{t("auth.register")}</Button>
              </Link>
            </div>
          ) : (
            !isLoading && <UserNav user={user} />
          )}
        </div>
      </div>
    </header>
  )
}

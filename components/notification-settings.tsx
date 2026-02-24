"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Bell, BellOff, Info } from "lucide-react"
import { useNotifications } from "@/components/notification-provider"
import { useToast } from "@/components/ui/use-toast"
import { useTranslation } from "@/components/language-provider"

export function NotificationSettings() {
  const { isSupported, permission, isSubscribed, subscribe, unsubscribe } = useNotifications()
  const { toast } = useToast()
  const { t } = useTranslation()
  const [isLoading, setIsLoading] = useState(false)

  const handleToggleNotifications = async () => {
    setIsLoading(true)

    try {
      if (isSubscribed) {
        // Unsubscribe
        const result = await unsubscribe()
        if (result) {
          toast({
            title: t("notifications.unsubscribed"),
            description: t("notifications.unsubscribed_desc"),
          })
        } else {
          toast({
            title: t("notifications.error"),
            description: t("notifications.error_unsubscribe"),
            variant: "destructive",
          })
        }
      } else {
        // Subscribe
        const result = await subscribe()
        if (result) {
          toast({
            title: t("notifications.subscribed"),
            description: t("notifications.subscribed_desc"),
          })
        } else if (permission === "denied") {
          toast({
            title: t("notifications.permission_denied"),
            description: t("notifications.permission_denied_desc"),
            variant: "destructive",
          })
        } else {
          toast({
            title: t("notifications.error"),
            description: t("notifications.error_subscribe"),
            variant: "destructive",
          })
        }
      }
    } catch (error) {
      console.error("Error toggling notifications:", error)
      toast({
        title: t("notifications.error"),
        description: t("notifications.error_generic"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (!isSupported) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.title")}</CardTitle>
          <CardDescription>{t("notifications.description")}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200">
            <Info className="h-5 w-5" />
            <p className="text-sm">{t("notifications.not_supported")}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("notifications.title")}</CardTitle>
        <CardDescription>{t("notifications.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {isSubscribed ? (
              <Bell className="h-5 w-5 text-blue-500" />
            ) : (
              <BellOff className="h-5 w-5 text-muted-foreground" />
            )}
            <div>
              <p className="font-medium">{t("notifications.push_notifications")}</p>
              <p className="text-sm text-muted-foreground">
                {isSubscribed ? t("notifications.push_enabled") : t("notifications.push_disabled")}
              </p>
            </div>
          </div>
          <Switch
            checked={isSubscribed}
            onCheckedChange={handleToggleNotifications}
            disabled={isLoading || permission === "denied"}
          />
        </div>

        {permission === "denied" && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200">
            <p className="text-sm">
              {t("notifications.browser_blocked")}
              <br />
              {t("notifications.browser_settings")}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <h3 className="text-sm font-medium">{t("notifications.notification_types")}</h3>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="trip-updates" className="text-sm">
                {t("notifications.trip_updates")}
              </label>
              <Switch id="trip-updates" defaultChecked disabled={!isSubscribed} />
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="booking-confirmations" className="text-sm">
                {t("notifications.booking_confirmations")}
              </label>
              <Switch id="booking-confirmations" defaultChecked disabled={!isSubscribed} />
            </div>
            <div className="flex items-center justify-between">
              <label htmlFor="promotions" className="text-sm">
                {t("notifications.promotions")}
              </label>
              <Switch id="promotions" disabled={!isSubscribed} />
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            // Send a test notification
            if (isSubscribed) {
              fetch("/api/push/send", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  title: t("notifications.test_title"),
                  body: t("notifications.test_body"),
                  icon: "/images/fermata-logo.png",
                  data: {
                    url: "/settings",
                  },
                }),
              })

              toast({
                title: t("notifications.test_sent"),
                description: t("notifications.test_sent_desc"),
              })
            }
          }}
          disabled={!isSubscribed}
        >
          {t("notifications.send_test")}
        </Button>
      </CardContent>
    </Card>
  )
}

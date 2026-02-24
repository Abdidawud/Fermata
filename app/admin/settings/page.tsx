"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/layouts/dashboard-layout";
import { useAuth } from "@/lib/auth-provider";
import { useTranslation } from "@/components/language-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Globe, Settings, Shield, CreditCard, Bell } from "lucide-react";

export default function AdminSettingsPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const { t } = useTranslation();

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "ADMIN")) {
    }
  }, [user, isLoading, router]);

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        Loading...
      </div>
    );
  }

  if (!user || user.role !== "ADMIN") {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {t("admin.system_settings")}
          </h2>
          <p className="text-muted-foreground">
            {t("admin.system_settings_description")}
          </p>
        </div>

        <Tabs defaultValue="general">
          <TabsList className="mb-4">
            <TabsTrigger value="general">
              <Settings className="mr-2 h-4 w-4" />
              {t("settings.general")}
            </TabsTrigger>
            <TabsTrigger value="localization">
              <Globe className="mr-2 h-4 w-4" />
              {t("settings.localization")}
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="mr-2 h-4 w-4" />
              {t("settings.security")}
            </TabsTrigger>
            <TabsTrigger value="payment">
              <CreditCard className="mr-2 h-4 w-4" />
              {t("settings.payment")}
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="mr-2 h-4 w-4" />
              {t("settings.notifications")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.general_settings")}</CardTitle>
                <CardDescription>
                  {t("settings.general_settings_description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="company-name">
                    {t("settings.company_name")}
                  </Label>
                  <Input id="company-name" defaultValue="Fermata Transit" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">
                    {t("settings.contact_email")}
                  </Label>
                  <Input
                    id="contact-email"
                    type="email"
                    defaultValue="contact@fermata-transit.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-phone">
                    {t("settings.contact_phone")}
                  </Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    defaultValue="+1 (555) 123-4567"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="website">{t("settings.website")}</Label>
                  <Input
                    id="website"
                    type="url"
                    defaultValue="https://fermata-transit.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">{t("settings.address")}</Label>
                  <Textarea
                    id="address"
                    defaultValue="123 Transit Way, Busopolis, CA 94123"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="maintenance-mode">
                      {t("settings.maintenance_mode")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.maintenance_mode_description")}
                    </p>
                  </div>
                  <Switch id="maintenance-mode" />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                  {t("actions.save_changes")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="localization">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.localization_settings")}</CardTitle>
                <CardDescription>
                  {t("settings.localization_settings_description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="default-language">
                    {t("settings.default_language")}
                  </Label>
                  <Select defaultValue="en">
                    <SelectTrigger id="default-language">
                      <SelectValue
                        placeholder={t("settings.select_language")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">English</SelectItem>
                      <SelectItem value="am">አማርኛ (Amharic)</SelectItem>
                      <SelectItem value="fr">Français (French)</SelectItem>
                      <SelectItem value="ar">العربية (Arabic)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timezone">{t("settings.timezone")}</Label>
                  <Select defaultValue="utc">
                    <SelectTrigger id="timezone">
                      <SelectValue
                        placeholder={t("settings.select_timezone")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="utc">UTC</SelectItem>
                      <SelectItem value="est">
                        Eastern Standard Time (EST)
                      </SelectItem>
                      <SelectItem value="cst">
                        Central Standard Time (CST)
                      </SelectItem>
                      <SelectItem value="mst">
                        Mountain Standard Time (MST)
                      </SelectItem>
                      <SelectItem value="pst">
                        Pacific Standard Time (PST)
                      </SelectItem>
                      <SelectItem value="eat">
                        East Africa Time (EAT)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date-format">
                    {t("settings.date_format")}
                  </Label>
                  <Select defaultValue="mdy">
                    <SelectTrigger id="date-format">
                      <SelectValue
                        placeholder={t("settings.select_date_format")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mdy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="dmy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="ymd">YYYY/MM/DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">{t("settings.currency")}</Label>
                  <Select defaultValue="usd">
                    <SelectTrigger id="currency">
                      <SelectValue
                        placeholder={t("settings.select_currency")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="usd">USD ($)</SelectItem>
                      <SelectItem value="eur">EUR (€)</SelectItem>
                      <SelectItem value="gbp">GBP (£)</SelectItem>
                      <SelectItem value="etb">ETB (Br)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="rtl-support">
                      {t("settings.rtl_support")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.rtl_support_description")}
                    </p>
                  </div>
                  <Switch id="rtl-support" defaultChecked />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                  {t("actions.save_changes")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.security_settings")}</CardTitle>
                <CardDescription>
                  {t("settings.security_settings_description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="two-factor">
                      {t("settings.two_factor_authentication")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.two_factor_description")}
                    </p>
                  </div>
                  <Switch id="two-factor" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="password-expiry">
                      {t("settings.password_expiry")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.password_expiry_description")}
                    </p>
                  </div>
                  <Switch id="password-expiry" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password-policy">
                    {t("settings.password_policy")}
                  </Label>
                  <Select defaultValue="strong">
                    <SelectTrigger id="password-policy">
                      <SelectValue
                        placeholder={t("settings.select_password_policy")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="basic">
                        {t("settings.password_policies.basic")}
                      </SelectItem>
                      <SelectItem value="medium">
                        {t("settings.password_policies.medium")}
                      </SelectItem>
                      <SelectItem value="strong">
                        {t("settings.password_policies.strong")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="session-timeout">
                    {t("settings.session_timeout")}
                  </Label>
                  <Select defaultValue="60">
                    <SelectTrigger id="session-timeout">
                      <SelectValue
                        placeholder={t("settings.select_session_timeout")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="15">
                        {t("settings.timeout_options.15_minutes")}
                      </SelectItem>
                      <SelectItem value="30">
                        {t("settings.timeout_options.30_minutes")}
                      </SelectItem>
                      <SelectItem value="60">
                        {t("settings.timeout_options.1_hour")}
                      </SelectItem>
                      <SelectItem value="120">
                        {t("settings.timeout_options.2_hours")}
                      </SelectItem>
                      <SelectItem value="240">
                        {t("settings.timeout_options.4_hours")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="ip-restriction">
                      {t("settings.ip_restriction")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.ip_restriction_description")}
                    </p>
                  </div>
                  <Switch id="ip-restriction" />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                  {t("actions.save_changes")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="payment">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.payment_settings")}</CardTitle>
                <CardDescription>
                  {t("settings.payment_settings_description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="payment-gateway">
                    {t("settings.payment_gateway")}
                  </Label>
                  <Select defaultValue="stripe">
                    <SelectTrigger id="payment-gateway">
                      <SelectValue
                        placeholder={t("settings.select_payment_gateway")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="stripe">Stripe</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="telebirr">TeleBirr</SelectItem>
                      <SelectItem value="chapa">Chapa</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="api-key">{t("settings.api_key")}</Label>
                  <Input
                    id="api-key"
                    type="password"
                    defaultValue="sk_test_123456789"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="webhook-url">
                    {t("settings.webhook_url")}
                  </Label>
                  <Input
                    id="webhook-url"
                    defaultValue="https://fermata-transit.com/api/webhooks/payment"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="test-mode">{t("settings.test_mode")}</Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.test_mode_description")}
                    </p>
                  </div>
                  <Switch id="test-mode" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="automatic-refunds">
                      {t("settings.automatic_refunds")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.automatic_refunds_description")}
                    </p>
                  </div>
                  <Switch id="automatic-refunds" />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                  {t("actions.save_changes")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>{t("settings.notification_settings")}</CardTitle>
                <CardDescription>
                  {t("settings.notification_settings_description")}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="push-notifications">
                      {t("settings.push_notifications")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.push_notifications_description")}
                    </p>
                  </div>
                  <Switch id="push-notifications" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="email-notifications">
                      {t("settings.email_notifications")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.email_notifications_description")}
                    </p>
                  </div>
                  <Switch id="email-notifications" defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="sms-notifications">
                      {t("settings.sms_notifications")}
                    </Label>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.sms_notifications_description")}
                    </p>
                  </div>
                  <Switch id="sms-notifications" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email-provider">
                    {t("settings.email_provider")}
                  </Label>
                  <Select defaultValue="sendgrid">
                    <SelectTrigger id="email-provider">
                      <SelectValue
                        placeholder={t("settings.select_email_provider")}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="sendgrid">SendGrid</SelectItem>
                      <SelectItem value="mailchimp">Mailchimp</SelectItem>
                      <SelectItem value="ses">Amazon SES</SelectItem>
                      <SelectItem value="smtp">Custom SMTP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-host">{t("settings.smtp_host")}</Label>
                  <Input id="smtp-host" defaultValue="smtp.example.com" />
                </div>
                <div className="grid gap-4 grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="smtp-port">{t("settings.smtp_port")}</Label>
                    <Input id="smtp-port" defaultValue="587" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="smtp-encryption">
                      {t("settings.smtp_encryption")}
                    </Label>
                    <Select defaultValue="tls">
                      <SelectTrigger id="smtp-encryption">
                        <SelectValue
                          placeholder={t("settings.select_encryption")}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">
                          {t("settings.encryption_types.none")}
                        </SelectItem>
                        <SelectItem value="ssl">
                          {t("settings.encryption_types.ssl")}
                        </SelectItem>
                        <SelectItem value="tls">
                          {t("settings.encryption_types.tls")}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="from-email">{t("settings.from_email")}</Label>
                  <Input
                    id="from-email"
                    type="email"
                    defaultValue="noreply@fermata-transit.com"
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button className="ml-auto bg-blue-500 hover:bg-blue-600">
                  {t("actions.save_changes")}
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

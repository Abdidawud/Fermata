"use client"

import { useState } from "react"
import { z } from "zod"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useToast } from "@/components/ui/use-toast"
import { Loader2, CreditCard, Phone } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

const paymentSchema = z
  .object({
    paymentMethod: z.enum(["CREDIT_CARD", "MOBILE_MONEY"]),
    cardNumber: z.string().optional(),
    cardholderName: z.string().optional(),
    expiryMonth: z.string().optional(),
    expiryYear: z.string().optional(),
    cvv: z.string().optional(),
    phoneNumber: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.paymentMethod === "CREDIT_CARD") {
        return !!data.cardNumber && !!data.cardholderName && !!data.expiryMonth && !!data.expiryYear && !!data.cvv
      }
      if (data.paymentMethod === "MOBILE_MONEY") {
        return !!data.phoneNumber
      }
      return true
    },
    {
      message: "Please fill in all required fields for the selected payment method",
      path: ["paymentMethod"],
    },
  )

type PaymentFormValues = z.infer<typeof paymentSchema>

interface PaymentGatewayProps {
  amount: number
  currency?: string
  onPaymentComplete: (result: any) => void
  onCancel?: () => void
}

export function PaymentGateway({ amount, currency = "USD", onPaymentComplete, onCancel }: PaymentGatewayProps) {
  const { toast } = useToast()
  const [isProcessing, setIsProcessing] = useState(false)

  const form = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentMethod: "CREDIT_CARD",
      cardNumber: "",
      cardholderName: "",
      expiryMonth: "",
      expiryYear: "",
      cvv: "",
      phoneNumber: "",
    },
  })

  const watchPaymentMethod = form.watch("paymentMethod")

  async function onSubmit(data: PaymentFormValues) {
    setIsProcessing(true)
    try {
      // Prepare payment data
      const paymentData = {
        amount,
        currency,
        paymentMethod: data.paymentMethod,
        ...(data.paymentMethod === "CREDIT_CARD"
          ? {
              cardDetails: {
                cardNumber: data.cardNumber,
                expiryMonth: data.expiryMonth,
                expiryYear: data.expiryYear,
                cvv: data.cvv,
              },
            }
          : {
              phoneNumber: data.phoneNumber,
            }),
      }

      // Process payment
      const response = await fetch("/api/payment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(paymentData),
      })

      const result = await response.json()

      if (result.status === "success") {
        toast({
          title: "Payment successful",
          description: "Your payment has been processed successfully.",
        })
        onPaymentComplete(result.data.payment)
      } else {
        throw new Error(result.error || "Payment failed")
      }
    } catch (error: any) {
      console.error("Payment error:", error)
      toast({
        title: "Payment failed",
        description: error.message || "There was an error processing your payment. Please try again.",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payment</CardTitle>
        <CardDescription>
          Complete your payment of {currency} {amount.toFixed(2)}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="paymentMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Payment Method</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="CREDIT_CARD" id="credit-card" />
                        <label
                          htmlFor="credit-card"
                          className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          <CreditCard className="h-4 w-4" />
                          Credit Card
                        </label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="MOBILE_MONEY" id="mobile-money" />
                        <label
                          htmlFor="mobile-money"
                          className="flex cursor-pointer items-center gap-2 text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          <Phone className="h-4 w-4" />
                          Mobile Money
                        </label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchPaymentMethod === "CREDIT_CARD" && (
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="cardNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Card Number</FormLabel>
                      <FormControl>
                        <Input placeholder="4111 1111 1111 1111" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cardholderName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cardholder Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="expiryMonth"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Month</FormLabel>
                        <FormControl>
                          <Input placeholder="MM" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="expiryYear"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Expiry Year</FormLabel>
                        <FormControl>
                          <Input placeholder="YY" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="cvv"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>CVV</FormLabel>
                        <FormControl>
                          <Input placeholder="123" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {watchPaymentMethod === "MOBILE_MONEY" && (
              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+251912345678" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="flex gap-2">
              <Button type="submit" className="flex-1 bg-blue-500 hover:bg-blue-600" disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay ${currency} ${amount.toFixed(2)}`
                )}
              </Button>
              {onCancel && (
                <Button type="button" variant="outline" onClick={onCancel} disabled={isProcessing}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

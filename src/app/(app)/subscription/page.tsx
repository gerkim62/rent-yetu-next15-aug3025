import { getSubscriptionData } from "@/features/subscription/server/get-subscription-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { LipaNaMpesaModal } from "@/components/lipa-na-mpesa-modal";
import { getReadableActionResult } from "@/lib/safe-action";
import { SubscriptionPricingSection } from "@/features/subscription/components/subscription-pricing-section";
import { CreditCard, MessageSquare, Calendar, ArrowRight, Sparkles } from "lucide-react";

export default async function SubscriptionPage() {
    const result = await getSubscriptionData({});

    if (!result?.data?.success || !result.data.payload) {
        return (
            <div className="container mx-auto py-8">
                <Card className="border-destructive">
                    <CardContent className="pt-6">
                        <p className="text-destructive">Error: {getReadableActionResult(result).message}</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const { activeSubscription, activeCustomPrice, smsData } = result.data.payload;
    const smsPercentage = smsData.totalPurchased > 0
        ? (smsData.remaining / smsData.totalPurchased) * 100
        : 0;

    return (
        <div className="">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold tracking-tight mb-2">Subscription Management</h1>
                <p className="text-muted-foreground text-lg">
                    Manage your subscription and SMS balance
                </p>
            </div>

            {/* Main Cards Grid */}
            <div className="grid gap-6 md:grid-cols-2 mb-8">
                {/* Subscription Card */}
                <Card className="relative overflow-hidden transition-all hover:shadow-lg h-full">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full -mr-16 -mt-16" />
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <CreditCard className="h-5 w-5 text-primary" />
                            <CardTitle>Current Subscription</CardTitle>
                        </div>
                        <CardDescription>Your active subscription details</CardDescription>
                    </CardHeader>
                    <CardContent className="h-full pb-0">
                        {activeSubscription ? (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                                    <span className="text-sm font-medium text-muted-foreground">Plan</span>
                                    <Badge variant="default" className="text-sm px-3 py-1">
                                        {activeSubscription.planName}
                                    </Badge>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Calendar className="h-4 w-4" />
                                            <span>Start Date</span>
                                        </div>
                                        <span className="font-medium">{formatDate(activeSubscription.startDate)}</span>
                                    </div>

                                    {activeSubscription.endDate && (
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                <Calendar className="h-4 w-4" />
                                                <span>End Date</span>
                                            </div>
                                            <span className="font-medium">{formatDate(activeSubscription.endDate)}</span>
                                        </div>
                                    )}

                                    <div className="flex items-center justify-between pt-2 border-t">
                                        <span className="text-sm text-muted-foreground">Amount Paid</span>
                                        <span className="text-lg font-bold">
                                            {formatCurrency(activeSubscription.amountPaid, "KES")}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        ) : (
                                <div className="flex flex-col h-full">
                                    <div className="flex-grow"></div>
                                    <div className="flex flex-col items-center p-6">
                                        <Sparkles className="h-12 w-12 text-muted-foreground mb-3" />
                                        <p className="text-muted-foreground mb-4 text-center">No active subscription</p>
                                    </div>
                                    <div className="flex-grow"></div>
                                    <a
                                        href="#subscription-pricing-section"
                                        className="flex items-center justify-center gap-2 w-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md font-medium transition-colors"
                                    >
                                        Choose a Plan
                                        <ArrowRight className="h-4 w-4" />
                                    </a>
                                </div>
                        )}
                    </CardContent>
                </Card>

                {/* SMS Balance Card */}
                <Card className="relative overflow-hidden transition-all hover:shadow-lg">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/10 to-transparent rounded-full -mr-16 -mt-16" />
                    <CardHeader>
                        <div className="flex items-center gap-2 mb-2">
                            <MessageSquare className="h-5 w-5 text-primary" />
                            <CardTitle>SMS Balance</CardTitle>
                        </div>
                        <CardDescription>Your SMS usage and remaining balance</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {/* SMS Stats */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-xs text-muted-foreground mb-1">Purchased</p>
                                    <p className="text-2xl font-bold">{smsData.totalPurchased}</p>
                                </div>
                                <div className="p-3 bg-muted rounded-lg">
                                    <p className="text-xs text-muted-foreground mb-1">Sent</p>
                                    <p className="text-2xl font-bold">{smsData.totalSent}</p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-muted-foreground">Remaining</span>
                                    <span className="font-medium">{smsData.remaining} SMS</span>
                                </div>
                                <div className="h-3 bg-secondary rounded-full overflow-hidden">
                                    <div
                                        className={`h-full transition-all rounded-full ${smsPercentage > 50 ? 'bg-primary' :
                                            smsPercentage > 20 ? 'bg-primary/70' : 'bg-destructive'
                                            }`}
                                        style={{ width: `${Math.max(smsPercentage, 2)}%` }}
                                    />
                                </div>
                            </div>

                            {/* Remaining Balance Highlight */}
                            <div className="p-4 bg-muted rounded-lg border border-border">
                                <div className="flex items-baseline justify-between">
                                    <span className="text-sm font-medium text-foreground">Available</span>
                                    <div className="text-right">
                                        <span className={`text-3xl font-bold ${smsData.remaining > 100
                                            ? 'text-green-600 dark:text-green-500'
                                            : smsData.remaining > 20
                                                ? 'text-yellow-600 dark:text-yellow-500'
                                                : 'text-destructive'
                                            }`}>
                                            {smsData.remaining}
                                        </span>
                                        <span className="text-sm text-muted-foreground ml-1">SMS</span>
                                    </div>
                                </div>
                            </div>

                            {/* Top Up Section */}
                            <div className="pt-2 space-y-3">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-medium">Top Up SMS</span>
                                    <Badge variant="outline" className="text-xs">1 SMS = 1 KSH</Badge>
                                </div>
                                <LipaNaMpesaModal>
                                    <Button className="w-full" size="lg">
                                        <MessageSquare className="h-4 w-4 mr-2" />
                                        Buy SMS Credits
                                    </Button>
                                </LipaNaMpesaModal>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Pricing Section */}
            {!activeSubscription && (
                <div id="subscription-pricing-section" className="scroll-mt-8">
                    <SubscriptionPricingSection activeCustomPrice={activeCustomPrice} />
                </div>
            )}
        </div>
    );
}
import { getSubscriptionData } from "@/features/subscription/server/get-subscription-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import { LipaNaMpesaModal } from "@/components/lipa-na-mpesa-modal";
import { pricingPlans } from "@/shared/constants/plans";
import { ContactSalesDialog } from "@/shared/components/contact-sales-dialog";
import { getReadableActionResult } from "@/lib/safe-action";



export default async function SubscriptionPage() {
    const result = await getSubscriptionData({});

    if (!result?.data?.success || !result.data.payload) {
        return <div>Error: {getReadableActionResult(result).message}</div>;
    }

    const { activeSubscription, activeCustomPrice, smsData } = result.data.payload;

    return (
        <div className="container mx-auto py-8">
            <h1 className="text-3xl font-bold mb-8">Subscription</h1>

            <div className="grid gap-6 md:grid-cols-2 mb-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Current Subscription</CardTitle>
                        <CardDescription>Your active subscription details</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {activeSubscription ? (
                            <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                    <span className="font-medium">Plan:</span>
                                    <Badge variant="secondary">{activeSubscription.planName}</Badge>
                                </div>
                                <div>
                                    <span className="font-medium">Start Date:</span>{" "}
                                    {formatDate(activeSubscription.startDate)}
                                </div>
                                {activeSubscription.endDate && (
                                    <div>
                                        <span className="font-medium">End Date:</span>{" "}
                                        {formatDate(activeSubscription.endDate)}
                                    </div>
                                )}
                                <div>
                                    <span className="font-medium">Amount Paid:</span>{" "}
                                    {formatCurrency(activeSubscription.amountPaid, "KES")}
                                </div>
                            </div>
                        ) : (
                            <p className="text-muted-foreground">No active subscription</p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>SMS Balance</CardTitle>
                        <CardDescription>Your SMS usage and remaining balance</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            <div>
                                <span className="font-medium">SMS Purchased:</span>{" "}
                                {smsData.totalPurchased}
                            </div>
                            <div>
                                <span className="font-medium">SMS Sent:</span>{" "}
                                {smsData.totalSent}
                            </div>
                            <div className="pt-2 border-t">
                                <span className="font-medium text-lg">SMS Remaining:</span>{" "}
                                <span className={`text-lg font-bold ${smsData.remaining > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {smsData.remaining}
                                </span>
                            </div>
                            <div className="pt-4">
                                <h4 className="font-medium mb-2">Top Up SMS (1 SMS = 1 KSH)</h4>
                                <LipaNaMpesaModal>
                                    <Button variant="outline">
                                        Buy SMS
                                    </Button>
                                </LipaNaMpesaModal>
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {!activeSubscription && (
                <div className="space-y-6">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold mb-2">Choose Your Plan</h2>
                        <p className="text-muted-foreground">Select a subscription plan that fits your property management needs</p>
                    </div>

                    {activeCustomPrice ? (
                        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                            <Card className="relative border-primary shadow-lg md:col-span-2 lg:col-span-4">
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                    <Badge className="bg-primary text-primary-foreground">Custom Plan</Badge>
                                </div>
                                <CardHeader className="text-center">
                                    <CardTitle className="text-xl">Custom Pricing</CardTitle>
                                    <div className="text-3xl font-bold">
                                        KES {activeCustomPrice.monthlyPrice.toLocaleString()}
                                    </div>
                                    <p className="text-sm text-muted-foreground">per month</p>
                                    <p className="text-sm text-muted-foreground">
                                        Tailored for your organization
                                    </p>
                                </CardHeader>
                                <CardContent className="text-center">
                                    <LipaNaMpesaModal>
                                        <Button variant="default" className="w-full">
                                            Pay KES {activeCustomPrice.monthlyPrice.toLocaleString()}
                                        </Button>
                                    </LipaNaMpesaModal>
                                </CardContent>
                            </Card>
                        </div>
                    ) : (
                            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                                {pricingPlans.map((plan) => (
                                    <Card key={plan.name} className={`relative ${plan.isPopular ? 'border-primary shadow-lg' : ''}`}>
                                        {plan.isPopular && (
                                            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                                <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                                            </div>
                                        )}
                                        <CardHeader className="text-center">
                                            <CardTitle className="text-xl">{plan.name}</CardTitle>
                                            <div className="text-3xl font-bold">
                                                {typeof plan.monthlyPrice === 'number' ? (
                                                    <>
                                                        KES {plan.monthlyPrice.toLocaleString()}
                                                    </>
                                                ) : (
                                                    plan.monthlyPrice
                                                )}
                                            </div>
                                            <p className="text-sm text-muted-foreground">per month</p>
                                            <p className="text-sm text-muted-foreground">
                                                {plan.minUnits}-{plan.maxUnits || '∞'} units
                                            </p>
                                        </CardHeader>
                                        <CardContent className="text-center">
                                        {plan.monthlyPrice === "Contact Us" ? (
                                            <ContactSalesDialog>
                                                <Button variant={plan.buttonVariant} className="w-full">
                                                    {plan.buttonText}
                                                </Button>
                                            </ContactSalesDialog>
                                        ) : (
                                                <LipaNaMpesaModal>
                                                    <Button variant={plan.buttonVariant} className="w-full">
                                                        Pay KES {Number(plan.monthlyPrice).toLocaleString()}
                                                    </Button>
                                                </LipaNaMpesaModal>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                            </div>
                    )}
                </div>
            )}
        </div>
    );
}
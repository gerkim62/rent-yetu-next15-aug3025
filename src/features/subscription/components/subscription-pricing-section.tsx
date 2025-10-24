"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { pricingPlans, YEARLY_DISCOUNT_PERCENTAGE } from "@/shared/constants/plans";
import { ContactSalesDialog } from "@/shared/components/contact-sales-dialog";
import { LipaNaMpesaModal } from "@/components/lipa-na-mpesa-modal";
import { useState } from "react";

interface SubscriptionPricingSectionProps {
    activeCustomPrice?: {
        monthlyPrice: number;
    } | null;
}

export function SubscriptionPricingSection({ activeCustomPrice }: SubscriptionPricingSectionProps) {
    const [isYearly, setIsYearly] = useState(false);

    const calculatePrice = (monthlyPrice: number | string) => {
        if (typeof monthlyPrice === 'string') return monthlyPrice;
        if (isYearly) {
            return Math.round(12 * monthlyPrice * (1 - YEARLY_DISCOUNT_PERCENTAGE / 100));
        }
        return monthlyPrice;
    };

    const getPeriod = () => isYearly ? "per Year" : "per Month";

    return (
        <div
            className="space-y-6">
            <div className="text-center">
                <h2 className="text-2xl font-bold mb-2">Choose Your Plan</h2>
                <p className="text-muted-foreground">Select a subscription plan that fits your property management needs</p>
            </div>

            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4">
                <Label htmlFor="billing-toggle" className="text-sm font-medium">
                    Monthly
                </Label>
                <Switch
                    id="billing-toggle"
                    checked={isYearly}
                    onCheckedChange={setIsYearly}
                />
                <Label htmlFor="billing-toggle" className="text-sm font-medium">
                    Yearly
                    <Badge variant="secondary" className="ml-2 text-xs">
                        Save {YEARLY_DISCOUNT_PERCENTAGE}%
                    </Badge>
                </Label>
            </div>

            {activeCustomPrice ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    <div className="relative border-primary shadow-lg md:col-span-2 lg:col-span-4 bg-card p-6 rounded-lg">
                        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                            <Badge className="bg-primary text-primary-foreground">Custom Plan</Badge>
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-semibold mb-2">Custom Pricing</h3>
                            <div className="text-3xl font-bold mb-1">
                                KES {calculatePrice(activeCustomPrice.monthlyPrice).toLocaleString()}
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                                {getPeriod()}
                            </p>
                            <p className="text-sm text-muted-foreground mb-6">
                                Tailored for your organization
                            </p>
                            <LipaNaMpesaModal>
                                <Button variant="default" className="w-full">
                                    Pay KES {calculatePrice(activeCustomPrice.monthlyPrice).toLocaleString()}
                                </Button>
                            </LipaNaMpesaModal>
                        </div>
                    </div>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {pricingPlans.map((plan) => (
                        <div key={plan.name} className={`relative bg-card p-6 rounded-lg border ${plan.isPopular ? 'border-primary shadow-lg' : 'border-border'}`}>
                            {plan.isPopular && (
                                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                                    <Badge className="bg-primary text-primary-foreground">Most Popular</Badge>
                                </div>
                            )}
                            <div className="text-center">
                                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                                <div className="text-3xl font-bold mb-1">
                                    {typeof plan.monthlyPrice === 'number' ? (
                                        <>
                                            KES {calculatePrice(plan.monthlyPrice).toLocaleString()}
                                        </>
                                    ) : (
                                        plan.monthlyPrice
                                    )}
                                </div>
                                {typeof plan.monthlyPrice === 'number' && (
                                    <p className="text-sm text-muted-foreground mb-4">
                                        {getPeriod()}
                                    </p>
                                )}
                                <p className="text-sm text-muted-foreground mb-6">
                                    {plan.minUnits}-{plan.maxUnits || '∞'} units
                                </p>
                                {plan.monthlyPrice === "Contact Us" ? (
                                    <ContactSalesDialog>
                                        <Button variant={plan.buttonVariant} className="w-full">
                                            {plan.buttonText}
                                        </Button>
                                    </ContactSalesDialog>
                                ) : (
                                    <LipaNaMpesaModal>
                                        <Button variant={plan.buttonVariant} className="w-full">
                                            Pay KES {calculatePrice(plan.monthlyPrice).toLocaleString()}
                                        </Button>
                                    </LipaNaMpesaModal>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
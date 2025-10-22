// Import shadcn/ui components
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// --- Main App Component ---

const pricingPlans = [
    {
        name: "Basic",
        minUnits: 5,
        maxUnits: 20,
        price: 1500,
        currency: "Ksh",
        period: "per month",
        isPopular: false,
        buttonText: "Try for Free",
        buttonVariant: "secondary" as const,
    },
    {
        name: "Standard",
        minUnits: 21,
        maxUnits: 50,
        price: 3500,
        currency: "Ksh",
        period: "per month",
        isPopular: true,
        buttonText: "Get Started",
        buttonVariant: "default" as const,
    },
    {
        name: "Premium",
        minUnits: 51,
        maxUnits: 100,
        price: 5000,
        currency: "Ksh",
        period: "per month",
        isPopular: false,
        buttonText: "Get Started",
        buttonVariant: "secondary" as const,
    },
    {
        name: "Enterprise",
        minUnits: 101,
        maxUnits: null,
        price: "Contact Us",
        currency: "",
        period: "for pricing",
        isPopular: false,
        buttonText: "Contact Sales",
        buttonVariant: "secondary" as const,
    },
];

export default function PricingSection() {
    return (
        <div 
        id="pricing-section"
        className="min-h-screen bg-background text-foreground antialiased relative overflow-hidden">
            {/* Animated background elements using theme colors */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent"></div>
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-accent/10 via-transparent to-transparent"></div>
            
            <div className="container mx-auto px-4 py-20 md:py-32 max-w-7xl relative z-10">

                {/* Header Section */}
                <div className="max-w-3xl mx-auto text-center mb-16 md:mb-20">
                    <h1 className="text-4xl md:text-5xl font-bold mb-4 tracking-tight bg-gradient-to-r from-foreground via-primary/80 to-accent/80 bg-clip-text text-transparent">
                        Simple, Transparent Pricing
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        All plans include all features. The only difference is the number of units you manage.
                    </p>
                </div>

                {/* Pricing Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {pricingPlans.map((plan) => (
                        <div
                            key={plan.name}
                            className={`flex flex-col ${plan.isPopular
                                ? "relative overflow-hidden border-2 shadow-xl md:scale-105 hover:shadow-2xl transition-all duration-300 bg-primary/10 border-primary/50 hover:border-primary"
                                    : "bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10"
                                } p-6 rounded-lg border`}
                        >
                            {plan.isPopular && (
                                <Badge className="absolute -right-12.5 top-5 rotate-45 w-40 justify-center shadow-md bg-primary border-0 text-primary-foreground">
                                    Most Popular
                                </Badge>
                            )}
                            <div className="pb-6">
                                <h3 className={`text-2xl ${plan.isPopular ? "text-primary" : "text-card-foreground"}`}>
                                    {plan.name}
                                </h3>
                                <p className={`text-base ${plan.isPopular ? "text-primary/80" : "text-muted-foreground"}`}>
                                    {plan.maxUnits ? `${plan.minUnits}-${plan.maxUnits} units` : `Above ${plan.minUnits - 1} units`}
                                </p>
                            </div>
                            <div className="flex-grow pt-4">
                                <div className="mb-2">
                                    {typeof plan.price === 'number' ? (
                                        <>
                                            <div className="flex items-baseline gap-1">
                                                <span className={`text-2xl font-semibold ${plan.isPopular ? "text-primary" : "text-muted-foreground"}`}>
                                                    {plan.currency}
                                                </span>
                                                <span className={`text-5xl font-bold tracking-tight ${plan.isPopular ? "text-primary" : "text-card-foreground"}`}>
                                                    {plan.price.toLocaleString()}
                                                </span>
                                            </div>
                                            <span className={`text-sm ${plan.isPopular ? "text-primary/80" : "text-muted-foreground"}`}>
                                                {plan.period}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <span className={`text-4xl font-bold tracking-tight block mb-1 ${plan.isPopular ? "text-primary" : "text-card-foreground"}`}>
                                                {plan.price}
                                            </span>
                                            <span className={`text-base ${plan.isPopular ? "text-primary/80" : "text-muted-foreground"}`}>
                                                {plan.period}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className="pt-4">
                                <Button variant={plan.buttonVariant} className="w-full h-11 text-base font-semibold">
                                    {plan.buttonText}
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export const pricingPlans = [
    {
        name: "Basic",
        minUnits: 5,
        maxUnits: 20,
        monthlyPrice: 1500,
        isPopular: false,
        buttonText: "Try for Free",
        buttonVariant: "secondary" as const,
    },
    {
        name: "Standard",
        minUnits: 21,
        maxUnits: 50,
        monthlyPrice: 3500,
        isPopular: true,
        buttonText: "Get Started",
        buttonVariant: "default" as const,
    },
    {
        name: "Premium",
        minUnits: 51,
        maxUnits: 100,
        monthlyPrice: 5000,
        isPopular: false,
        buttonText: "Get Started",
        buttonVariant: "secondary" as const,
    },
    {
        name: "Enterprise",
        minUnits: 101,
        maxUnits: null,
        monthlyPrice: "Contact Us",
        isCustom: true,
        isPopular: false,
        buttonText: "Contact Sales",
        buttonVariant: "secondary" as const,
    },
] as const;

export const YEARLY_DISCOUNT_PERCENTAGE = 10;
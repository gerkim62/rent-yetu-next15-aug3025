// Import shadcn/ui components
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";

// --- Main App Component ---

export default function PricingSection() {
    return (
        // Use shadcn CSS variables for colors
        <div className="bg-background text-foreground min-h-screen antialiased">
            <div className="container mx-auto px-4 py-20 md:py-32 max-w-7xl">

                {/* Header Section */}
                <div className="max-w-3xl mx-auto text-center mb-16 md:mb-20">
                    <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
                        Simple, Transparent Pricing
                    </h1>
                    <p className="text-lg text-muted-foreground">
                        All plans include all features. The only difference is the number of units you manage.
                    </p>
                </div>

                {/* Pricing Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Card 1: Basic */}
                    <Card className="flex flex-col hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-10">
                            <CardTitle className="text-2xl">Basic</CardTitle>
                            <CardDescription className="text-base">5-20 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-6">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight">1,500</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-8">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Try for Free</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 2: Standard (Highlighted) */}
                    <Card className="flex flex-col relative overflow-hidden border-2 border-primary shadow-xl md:scale-105 hover:shadow-2xl transition-shadow bg-primary/5">
                        <Badge className="absolute -right-14 top-8 rotate-45 w-40 justify-center shadow-md">
                            Most Popular
                        </Badge>
                        <CardHeader className="pb-10">
                            <CardTitle className="text-primary text-2xl">Standard</CardTitle>
                            <CardDescription className="text-base">21-50 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-6">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-primary/70">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-primary">3,500</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-8">
                            <Button variant="default" className="w-full h-11 text-base font-semibold">Get Started</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 3: Premium */}
                    <Card className="flex flex-col hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-10">
                            <CardTitle className="text-2xl">Premium</CardTitle>
                            <CardDescription className="text-base">51-100 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-6">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight">5,000</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-8">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Get Started</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 4: Enterprise */}
                    <Card className="flex flex-col hover:shadow-lg transition-shadow">
                        <CardHeader className="pb-10">
                            <CardTitle className="text-2xl">Enterprise</CardTitle>
                            <CardDescription className="text-base">Above 100 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-6">
                                <span className="text-4xl font-bold tracking-tight block mb-1">Contact Us</span>
                                <span className="text-base text-muted-foreground">for pricing</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-8">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Contact Sales</Button>
                        </CardFooter>
                    </Card>

                </div>
            </div>
        </div>
    );
}
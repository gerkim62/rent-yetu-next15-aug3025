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

                    {/* Card 1: Basic */}
                    <Card className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                        <CardHeader className="pb-6">
                            <CardTitle className="text-2xl text-card-foreground">Basic</CardTitle>
                            <CardDescription className="text-base text-muted-foreground">5-20 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-4">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-card-foreground">1,500</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Try for Free</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 2: Standard (Highlighted) */}
                    <Card className="flex flex-col relative overflow-hidden border-2 shadow-xl md:scale-105 hover:shadow-2xl transition-all duration-300 bg-primary/10 border-primary/50 hover:border-primary">
                        <Badge className="absolute -right-14 top-8 rotate-45 w-40 justify-center shadow-md bg-primary border-0 text-primary-foreground">
                            Most Popular
                        </Badge>
                        <CardHeader className="pb-6">
                            <CardTitle className="text-2xl text-primary">Standard</CardTitle>
                            <CardDescription className="text-base text-primary/80">21-50 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-4">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-primary">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-primary">3,500</span>
                                </div>
                                <span className="text-sm text-primary/80">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-4">
                            <Button variant="default" className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/25">Get Started</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 3: Premium */}
                    <Card className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                        <CardHeader className="pb-6">
                            <CardTitle className="text-2xl text-card-foreground">Premium</CardTitle>
                            <CardDescription className="text-base text-muted-foreground">51-100 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-4">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-card-foreground">5,000</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Get Started</Button>
                        </CardFooter>
                    </Card>

                    {/* Card 4: Enterprise */}
                    <Card className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10">
                        <CardHeader className="pb-6">
                            <CardTitle className="text-2xl text-card-foreground">Enterprise</CardTitle>
                            <CardDescription className="text-base text-muted-foreground">Above 100 units</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <div className="mb-4">
                                <span className="text-4xl font-bold tracking-tight block mb-1 text-card-foreground">Contact Us</span>
                                <span className="text-base text-muted-foreground">for pricing</span>
                            </div>
                        </CardContent>
                        <CardFooter className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Contact Sales</Button>
                        </CardFooter>
                    </Card>

                </div>
            </div>
        </div>
    );
}

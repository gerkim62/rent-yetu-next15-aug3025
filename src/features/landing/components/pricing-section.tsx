// Import shadcn/ui components
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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
                    <div className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 p-6 rounded-lg border">
                        <div className="pb-6">
                            <h3 className="text-2xl text-card-foreground">Basic</h3>
                            <p className="text-base text-muted-foreground">5-20 units</p>
                        </div>
                        <div className="flex-grow pt-4">
                            <div className="mb-2">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-card-foreground">1,500</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Try for Free</Button>
                        </div>
                    </div>

                    {/* Card 2: Standard (Highlighted) */}
                    <div className="flex flex-col relative overflow-hidden border-2 shadow-xl md:scale-105 hover:shadow-2xl transition-all duration-300 bg-primary/10 border-primary/50 hover:border-primary p-6 rounded-lg">
                        <Badge className="absolute -right-12.5 top-5 rotate-45 w-40 justify-center shadow-md bg-primary border-0 text-primary-foreground">
                            Most Popular
                        </Badge>
                        <div className="pb-6">
                            <h3 className="text-2xl text-primary">Standard</h3>
                            <p className="text-base text-primary/80">21-50 units</p>
                        </div>
                        <div className="flex-grow pt-4">
                            <div className="mb-2">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-primary">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-primary">3,500</span>
                                </div>
                                <span className="text-sm text-primary/80">per month</span>
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button variant="default" className="w-full h-11 text-base font-semibold shadow-lg shadow-primary/25">Get Started</Button>
                        </div>
                    </div>

                    {/* Card 3: Premium */}
                    <div className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 p-6 rounded-lg border">
                        <div className="pb-6">
                            <h3 className="text-2xl text-card-foreground">Premium</h3>
                            <p className="text-base text-muted-foreground">51-100 units</p>
                        </div>
                        <div className="flex-grow pt-4">
                            <div className="mb-2">
                                <div className="flex items-baseline gap-1">
                                    <span className="text-2xl font-semibold text-muted-foreground">Ksh</span>
                                    <span className="text-5xl font-bold tracking-tight text-card-foreground">5,000</span>
                                </div>
                                <span className="text-sm text-muted-foreground">per month</span>
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Get Started</Button>
                        </div>
                    </div>

                    {/* Card 4: Enterprise */}
                    <div className="flex flex-col bg-card/50 backdrop-blur-sm border-border/50 hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 p-6 rounded-lg border">
                        <div className="pb-6">
                            <h3 className="text-2xl text-card-foreground">Enterprise</h3>
                            <p className="text-base text-muted-foreground">Above 100 units</p>
                        </div>
                        <div className="flex-grow pt-4">
                            <div className="mb-2">
                                <span className="text-4xl font-bold tracking-tight block mb-1 text-card-foreground">Contact Us</span>
                                <span className="text-base text-muted-foreground">for pricing</span>
                            </div>
                        </div>
                        <div className="pt-4">
                            <Button variant="secondary" className="w-full h-11 text-base font-semibold">Contact Sales</Button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

import { Building2 } from 'lucide-react';

export default function LandingHeader() {
    return (
        <header className="bg-background border-b sticky top-0 z-50">
            <nav className="md:container mx-auto px-4 md:px-6 py-3 md:py-4 flex justify-between items-center">
                <div className="text-2xl font-bold text-foreground flex items-center">
                    <Building2 className="inline-block w-8 h-8 text-primary mr-2" />
                    Propel<span className="text-primary">Rent</span>
                </div>
                <div className="hidden md:flex items-center space-x-6">
                    <a href="#features" className="text-muted-foreground hover:text-primary">Features</a>
                    <a href="#" className="text-muted-foreground hover:text-primary">Pricing</a>
                    <a href="#" className="text-muted-foreground hover:text-primary">Tutorials</a>
                    <a href="#" className="text-muted-foreground hover:text-primary">User Manual</a>
                </div>
                <div className="flex items-center space-x-2">
                    <button className="bg-secondary text-secondary-foreground font-semibold px-5 py-2 rounded-lg hover:bg-secondary/80 transition duration-300">
                        Login
                    </button>
                    <button className="bg-primary text-primary-foreground font-semibold px-5 py-2 rounded-lg hover:bg-primary/90 transition duration-300">
                        Get Started Free
                    </button>
                </div>
            </nav>
        </header>
    );
}
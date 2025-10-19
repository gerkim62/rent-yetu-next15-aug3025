export default function Footer() {
    return (
        <footer className="bg-background border-t">
            <div className="md:container mx-auto px-4 md:px-6 py-6 md:py-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4 text-foreground">PropelRent</h4>
                        <p className="text-muted-foreground">The modern solution for property management.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4 text-foreground">Product</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#features" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Features</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Pricing</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Security</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4 text-foreground">Resources</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Tutorials</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">User Manual</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Contact Us</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4 text-foreground">Legal</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Privacy Policy</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-muted-foreground hover:text-foreground transition-colors duration-200">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-6 md:mt-10 pt-4 md:pt-8 border-t text-center text-muted-foreground">
                    &copy; {new Date().getFullYear()} Gerison Systems. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
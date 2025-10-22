"use client";

import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { app } from "@/shared/constants/app";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function LandingHeader() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <header className="bg-background/95 backdrop-blur-sm border-b sticky top-0 z-50">
            <nav className="md:container mx-auto px-4 md:px-6 py-3 md:py-4 flex justify-between items-center">
                <div className="text-xl md:text-2xl font-bold text-foreground flex items-center">
                    <Image src="/logo.png" alt={`${app.name} Logo`} width={32} height={32} className="w-6 h-6 md:w-8 md:h-8 mr-2" />
                    {app.name}
                </div>

                {/* Desktop Navigation */}
                <div className="hidden md:flex items-center space-x-6">
                    <a href="#features" className="text-muted-foreground hover:text-primary transition-colors duration-200">Features</a>
                    <a href="#pricing-section" className="text-muted-foreground hover:text-primary transition-colors duration-200">Pricing</a>
                    <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-200">Tutorials</a>
                    <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-200">User Manual</a>
                </div>

                {/* Desktop Buttons */}
                <div className="hidden md:flex items-center space-x-2">
                    <Button asChild variant="secondary">
                        <Link href="/auth">
                            Login
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link href="/auth">
                            Get Started Free
                        </Link>
                    </Button>
                </div>

                {/* Mobile Menu Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="md:hidden"
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </Button>
            </nav>

            {/* Mobile Menu */}
            <div className={`md:hidden overflow-hidden transition-all duration-300 ease-in-out ${isMenuOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}>
                <div className="px-4 py-4 space-y-4 bg-background/98 backdrop-blur-sm border-t">
                    {/* Mobile Navigation Links */}
                    <div className="flex flex-col space-y-3">
                        <a href="#features" className="text-muted-foreground hover:text-primary transition-colors duration-200 py-2" onClick={() => setIsMenuOpen(false)}>Features</a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-200 py-2" onClick={() => setIsMenuOpen(false)}>Pricing</a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-200 py-2" onClick={() => setIsMenuOpen(false)}>Tutorials</a>
                        <a href="#" className="text-muted-foreground hover:text-primary transition-colors duration-200 py-2" onClick={() => setIsMenuOpen(false)}>User Manual</a>
                    </div>

                    {/* Mobile Action Buttons */}
                    <div className="flex flex-col space-y-2 pt-2 border-t">
                        <Button asChild variant="secondary" className="justify-start">
                            <Link href="/auth">
                                Login
                            </Link>
                        </Button>
                        <Button asChild className="justify-start">
                            <Link href="/auth">
                                Get Started Free
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>
        </header>
    );
}
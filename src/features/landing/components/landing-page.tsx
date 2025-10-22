import LandingHeader from './landing-header';
import HeroSection from './hero-section';
import FeaturesSection from './features-section';
import CTASection from './cta-section';
import Footer from './footer';
import PricingSection from '@/features/landing/components/pricing-section';

export default function LandingPage() {
    return (
        <div className="bg-background text-foreground">
            <LandingHeader />
            <main>
                <HeroSection />
                <FeaturesSection />
                <PricingSection />
                <CTASection />
            </main>
            <Footer />
        </div>
    );
}
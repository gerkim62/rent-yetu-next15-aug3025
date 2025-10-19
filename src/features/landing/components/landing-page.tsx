import LandingHeader from './landing-header';
import HeroSection from './hero-section';
import FeaturesSection from './features-section';
import CTASection from './cta-section';
import Footer from './footer';

export default function LandingPage() {
    return (
        <div className="bg-background text-foreground">
            <LandingHeader />
            <main>
                <HeroSection />
                <FeaturesSection />
                <CTASection />
            </main>
            <Footer />
        </div>
    );
}
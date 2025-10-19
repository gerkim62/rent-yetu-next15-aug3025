export default function CTASection() {
    return (
        <section className="bg-primary text-primary-foreground">
            <div className="md:container mx-auto px-4 md:px-6 py-12 md:py-20 text-center">
                <h2 className="text-2xl md:text-4xl font-bold">Ready to Make Property Management Easy?</h2>
                <p className="mt-3 md:mt-4 text-base md:text-lg text-primary-foreground/90 max-w-2xl mx-auto">Join many other landlords who are managing their properties without the stress. Try it for free today, no commitment required.</p>
                <button className="mt-6 md:mt-8 bg-primary-foreground text-primary font-semibold px-6 md:px-10 py-3 md:py-4 rounded-lg hover:bg-primary-foreground/90 transition duration-300 text-lg md:text-xl">
                    Start for Free
                </button>
            </div>
        </section>
    );
}
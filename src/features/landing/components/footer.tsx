export default function Footer() {
    return (
        <footer className="bg-slate-900 text-slate-50">
            <div className="md:container mx-auto px-4 md:px-6 py-6 md:py-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4">PropelRent</h4>
                        <p className="text-slate-400">The modern solution for property management.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4">Product</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#features" className="text-slate-400 hover:text-slate-50">Features</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Pricing</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Security</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4">Resources</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Tutorials</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">User Manual</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Contact Us</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-lg mb-2 md:mb-4">Legal</h4>
                        <ul>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Privacy Policy</a></li>
                            <li className="mb-1 md:mb-2"><a href="#" className="text-slate-400 hover:text-slate-50">Terms of Service</a></li>
                        </ul>
                    </div>
                </div>
                <div className="mt-6 md:mt-10 pt-4 md:pt-8 border-t border-slate-700 text-center text-slate-400">
                    &copy; {new Date().getFullYear()} Gerison Systems. All rights reserved.
                </div>
            </div>
        </footer>
    );
}
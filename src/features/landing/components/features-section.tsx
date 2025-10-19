import {
    ShieldCheck,
    Building2,
    Users,
    CreditCard,
    Wrench,
    MessageSquare,
    LayoutGrid,
    TrendingUp,
    History,
    KeyRound,
    Percent,
} from 'lucide-react';

const features = [
    {
        icon: <Building2 className="w-8 h-8 text-primary" />,
        title: 'See All Your Properties',
        description: 'Keep track of all your properties and units in one simple, organized place, from single homes to apartment buildings.',
    },
    {
        icon: <LayoutGrid className="w-8 h-8 text-primary" />,
        title: 'Track Empty & Occupied Units',
        description: 'Instantly see which units are available or filled. This helps you fill empty spots faster and earn more rental income.',
    },
    {
        icon: <Users className="w-8 h-8 text-primary" />,
        title: 'Organize Tenant Information',
        description: 'Keep all tenant details, lease papers, and payment history stored securely. Find any information you need in seconds.',
    },
    {
        icon: <CreditCard className="w-8 h-8 text-primary" />,
        title: 'Automate Rent Collection',
        description: 'Stop chasing rent. Send automatic reminders and let tenants pay online. Easily see who has paid and who is late.',
    },
    {
        icon: <Wrench className="w-8 h-8 text-primary" />,
        title: 'Manage Maintenance Easily',
        description: 'Let tenants report repair needs online. You can track every issue from the moment it\'s reported until the job is done.',
    },
    {
        icon: <MessageSquare className="w-8 h-8 text-primary" />,
        title: 'Communicate via SMS',
        description: 'Send automatic payment reminders, announcements, or messages directly to your tenants\' phones.',
    },
    {
        icon: <TrendingUp className="w-8 h-8 text-primary" />,
        title: 'Track Your Expenses',
        description: 'Record and sort all your property-related costs. Get a clear picture of your profits with simple reports.',
    },
    {
        icon: <Percent className="w-8 h-8 text-primary" />,
        title: 'Manage Discounts',
        description: 'Easily give and track tenant discounts or special offers. The system automatically handles all the adjustments for you.',
    },
    {
        icon: <KeyRound className="w-8 h-8 text-primary" />,
        title: 'Control User Access',
        description: 'Invite your caretaker, accountant, or others to help out. You decide exactly what they can see and do in the system.',
    },
    {
        icon: <History className="w-8 h-8 text-primary" />,
        title: 'View Activity History',
        description: 'A complete activity log shows every important action taken in your account, so you always know what\'s going on.',
    },
    {
        icon: <ShieldCheck className="w-8 h-8 text-primary" />,
        title: 'Safe and Secure',
        description: 'We use top-level security and data encryption to keep your business and tenant information private and protected.',
    },
];

export default function FeaturesSection() {
    return (
        <section id="features" className="py-12 md:py-24 bg-muted">
            <div className="md:container mx-auto px-4 md:px-6">
                <div className="text-center mb-8 md:mb-16">
                    <h2 className="text-3xl md:text-4xl font-bold text-foreground">Everything You Need in One Place</h2>
                    <p className="mt-3 md:mt-4 text-base md:text-lg text-muted-foreground">All the tools to run your properties well and grow your business.</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10">
                    {features.map((feature) => (
                        <div key={feature.title} className="bg-card p-4 md:p-8 rounded-xl border transition-shadow duration-300">
                            <div className="mb-3 md:mb-4">{feature.icon}</div>
                            <h3 className="text-lg md:text-xl font-semibold text-card-foreground mb-2">{feature.title}</h3>
                            <p className="text-muted-foreground">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
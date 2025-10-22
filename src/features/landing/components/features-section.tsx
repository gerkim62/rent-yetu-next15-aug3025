'use client';
import { useState, useCallback, memo } from 'react';
import {
	ShieldCheck,
	CreditCard,
	Wrench,
	MessageSquare,
	LayoutGrid,
	TrendingUp,
	History,
	Percent,
	Plus,
} from 'lucide-react';
import { TenantsIcon } from '@/shared/components/icons';

// Icon classes are already responsive (w-5 h-5 base, md:w-8 md:h-8 desktop)
const features = [
	{
		icon: <CreditCard className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Automate Rent Collection',
		description:
			'Stop chasing rent. Send SMS reminders and let tenants pay online. Easily see who has paid and who is late.',
	},
	{
		icon: <MessageSquare className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Communicate via SMS',
		description:
			'Send SMS payment reminders, announcements, or messages directly to your tenants\' phones.',
	},
	{
		icon: <LayoutGrid className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Track Vacant & Occupied Units',
		description:
			'Instantly see which units are available or occupied. This helps you fill empty spots faster and earn more rental income.',
	},
	{
		icon: <TenantsIcon className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Organize Tenant Information',
		description:
			'Keep all tenant details, and payment history stored securely. Find any information you need in seconds.',
	},
	{
		icon: <Wrench className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Manage Maintenance Easily',
		description:
			'Let tenants report repair needs. You can track every issue from the moment it\'s reported until the job is done.',
	},
	{
		icon: <TrendingUp className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Track Your Expenses',
		description:
			'Record and sort all your property-related costs. Get a clear picture of your profits.',
	},
	{
		icon: <Percent className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Manage Discounts',
		description:
			'Easily give and track tenant discounts or special offers. The system automatically handles all the adjustments for you.',
	},
	{
		icon: <History className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'View Activity History',
		description:
			'A complete activity log shows every important action taken in your workspace, so you always know what\'s going on.',
	},
	{
		icon: <ShieldCheck className="w-5 h-5 md:w-8 md:h-8 text-primary" />,
		title: 'Safe and Secure',
		description:
			'We use top-level security and data encryption to keep your business and tenant information private and protected.',
	},
];

// ✅ FIX 1: Memoized accordion item to prevent unnecessary re-renders
const MobileAccordionItem = memo(({ 
	feature, 
	index, 
	isOpen, 
	onToggle 
}: { 
	feature: typeof features[0]; 
	index: number; 
	isOpen: boolean; 
	onToggle: (index: number) => void;
}) => {
	return (
		<div
			className={`bg-card/80 backdrop-blur-sm rounded-xl border transition-all duration-200 ease-in-out ${
				isOpen
					? 'shadow-lg shadow-primary/10 border-primary/30'
					: 'shadow-sm hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20 border-border/10'
			} overflow-hidden`}
		>
			{/* Header - ✅ FIX 2: Added active state for instant feedback */}
			<div
				className="flex justify-between items-center p-3 cursor-pointer active:scale-[0.98] transition-transform duration-75"
				onClick={() => onToggle(index)}
				aria-expanded={isOpen}
				aria-controls={`feature-desc-${index}`}
			>
				<div className="flex items-center gap-2.5">
					{feature.icon}
					<h3
						className={`text-base font-semibold transition-colors duration-150 ${
							isOpen ? 'text-primary' : 'text-card-foreground'
						}`}
					>
						{feature.title}
					</h3>
				</div>
				<div
					className={`text-primary flex-shrink-0 ml-2 rounded-full p-0.5 transition-all duration-200 ${
						isOpen ? 'bg-primary/10' : 'bg-transparent'
					}`}
				>
					<Plus
						className={`w-4 h-4 transition-transform duration-200 ease-in-out ${
							isOpen ? 'rotate-45' : 'rotate-0'
						}`}
					/>
				</div>
			</div>

			{/* Animated description panel - ✅ FIX 3: Specific transition properties + will-change */}
			<div
				id={`feature-desc-${index}`}
				className={`grid transition-[grid-template-rows,opacity] duration-200 ease-in-out will-change-[grid-template-rows,opacity] ${
					isOpen
						? 'grid-rows-[1fr] opacity-100'
						: 'grid-rows-[0fr] opacity-0'
				}`}
			>
				<div className="overflow-hidden">
					<div className="px-3 pb-3 pt-2 border-t border-border/20">
						<p className="text-muted-foreground text-sm">
							{feature.description}
						</p>
					</div>
				</div>
			</div>
		</div>
	);
});

MobileAccordionItem.displayName = 'MobileAccordionItem';

// ✅ FIX 4: Memoized desktop card to prevent unnecessary re-renders
const DesktopCard = memo(({ 
	feature, 
	index 
}: { 
	feature: typeof features[0]; 
	index: number;
}) => {
	const isOdd = index % 2 !== 0;

	return (
		<div className={`hidden md:block h-full ${isOdd ? 'md:mt-8 lg:mt-0' : ''}`}>
			<div 
				className="bg-card/80 backdrop-blur-sm rounded-2xl border border-border/10 p-6 shadow-sm transition-all duration-300 ease-in-out hover:shadow-xl hover:shadow-primary/10 hover:border-primary/20 h-full hover:scale-[1.03] transform-gpu"
			>
				<div className="mb-4">{feature.icon}</div>
				<h3 className="text-lg md:text-xl font-semibold text-card-foreground mb-2">
					{feature.title}
				</h3>
				<p className="text-muted-foreground text-base">
					{feature.description}
				</p>
			</div>
		</div>
	);
});

DesktopCard.displayName = 'DesktopCard';

export default function FeaturesSection() {
	const [openFeatureIndex, setOpenFeatureIndex] = useState<number | null>(null);

	// ✅ FIX 5: Memoized callback prevents recreation on each render
	const handleToggle = useCallback((index: number) => {
		setOpenFeatureIndex((prevIndex: number | null) => (prevIndex === index ? null : index));
	}, []);

	return (
		<section
			id="features"
			className="py-12 md:py-24 bg-muted relative overflow-hidden"
		>
			{/* Background elements */}
			<div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-primary/10"></div>
			<div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl"></div>
			<div className="absolute bottom-20 right-10 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
			<div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl"></div>
			<div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>

			<div className="md:container mx-auto px-4 md:px-6 relative z-10">
				<div className="text-center mb-10 md:mb-16">
					<h2 className="text-2xl md:text-4xl font-bold text-foreground">
						Everything You Need in One Place
					</h2>
					<p className="mt-3 md:mt-4 text-sm md:text-lg text-muted-foreground">
						All the tools to run your properties well and grow your business.
					</p>
				</div>

				{/* Grid Container */}
				<div className="grid grid-cols-1 gap-3 max-w-lg mx-auto md:max-w-none md:mx-0 md:gap-8 md:grid-cols-2 lg:grid-cols-3">
					{features.map((feature, index) => {
						const isOpen = openFeatureIndex === index;

						return (
							<div key={feature.title}>
								{/* Mobile Accordion View */}
								<div className="md:hidden">
									<MobileAccordionItem
										feature={feature}
										index={index}
										isOpen={isOpen}
										onToggle={handleToggle}
									/>
								</div>

								{/* Desktop Grid Card View */}
								<DesktopCard feature={feature} index={index} />
							</div>
						);
					})}
				</div>
			</div>
		</section>
	);
}
"use client";

import { MessageCircle, CreditCard, User, LucideProps } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Custom SVG Icons
const HomeIcon = ({ className, ...props }: LucideProps) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="currentColor"
    {...props}
  >
    <path d="M23.121,9.069,15.536,1.483a5.008,5.008,0,0,0-7.072,0L.879,9.069A2.978,2.978,0,0,0,0,11.19v9.817a3,3,0,0,0,3,3H21a3,3,0,0,0,3-3V11.19A2.978,2.978,0,0,0,23.121,9.069ZM15,22.007H9V18.073a3,3,0,0,1,6,0Zm7-1a1,1,0,0,1-1,1H17V18.073a5,5,0,0,0-10,0v3.934H3a1,1,0,0,1-1-1V11.19a1.008,1.008,0,0,1,.293-.707L9.878,2.9a3.008,3.008,0,0,1,4.244,0l7.585,7.586A1.008,1.008,0,0,1,22,11.19Z"/>
  </svg>
);

const TenantsIcon = ({ className, ...props }: LucideProps) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor"
    {...props}
    strokeWidth="1.5"
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M18 7.16C17.94 7.15 17.87 7.15 17.81 7.16C16.43 7.11 15.33 5.98 15.33 4.58C15.33 3.15 16.48 2 17.91 2C19.34 2 20.49 3.16 20.49 4.58C20.48 5.98 19.38 7.11 18 7.16Z" />
    <path d="M16.9699 14.44C18.3399 14.67 19.8499 14.43 20.9099 13.72C22.3199 12.78 22.3199 11.24 20.9099 10.3C19.8399 9.59004 18.3099 9.35003 16.9399 9.59003" />
    <path d="M5.96998 7.16C6.02998 7.15 6.09998 7.15 6.15998 7.16C7.53998 7.11 8.63998 5.98 8.63998 4.58C8.63998 3.15 7.48998 2 6.05998 2C4.62998 2 3.47998 3.16 3.47998 4.58C3.48998 5.98 4.58998 7.11 5.96998 7.16Z" />
    <path d="M6.99994 14.44C5.62994 14.67 4.11994 14.43 3.05994 13.72C1.64994 12.78 1.64994 11.24 3.05994 10.3C4.12994 9.59004 5.65994 9.35003 7.02994 9.59003" />
    <path d="M12 14.63C11.94 14.62 11.87 14.62 11.81 14.63C10.43 14.58 9.32996 13.45 9.32996 12.05C9.32996 10.62 10.48 9.46997 11.91 9.46997C13.34 9.46997 14.49 10.63 14.49 12.05C14.48 13.45 13.38 14.59 12 14.63Z" />
    <path d="M9.08997 17.78C7.67997 18.72 7.67997 20.26 9.08997 21.2C10.69 22.27 13.31 22.27 14.91 21.2C16.32 20.26 16.32 18.72 14.91 17.78C13.32 16.72 10.69 16.72 9.08997 17.78Z" />
  </svg>
);

const navItems = [
  { icon: CreditCard, label: 'Payments', href: '/payments' },
  { icon: MessageCircle, label: 'Messages', href: '/sms' },
  { icon: HomeIcon, label: 'Home', href: '/' },
  { icon: TenantsIcon, label: 'Tenants', href: '/tenants' },
  { icon: User, label: 'Profile', href: '/profile' },
];

export default function MobileBottomBar() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card/95 backdrop-blur-xl border-t border-border sm:hidden z-50">
      <div className="px-4 py-2">
        <div className="grid grid-cols-5 items-center max-w-screen-xl mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isCenter = item.href === '/';
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center transition-all duration-300 ${
                  isCenter ? 'relative -mt-6' : ''
                }`}
              >
                {isCenter ? (
                  <div className={`size-12 rounded-full ${isActive ? 'bg-primary' : 'bg-muted'} flex items-center justify-center shadow-lg transition-transform duration-300 ${
                    isActive ? 'scale-110 shadow-xl' : 'scale-100'
                  }`}>
                    <Icon className={`w-6 h-6 ${isActive ? 'text-primary-foreground' : 'text-muted-foreground'}`} />
                  </div>
                ) : (
                  <>
                    <div className={`transition-all duration-300 ${
                      isActive ? 'scale-110' : 'scale-100'
                    }`}>
                      <Icon 
                        className={`w-6 h-6 transition-colors duration-300 ${
                          isActive ? 'text-primary' : 'text-muted-foreground'
                        }`}
                      />
                    </div>
                    <span className={`text-xs mt-1 transition-all duration-300 ${
                      isActive ? 'text-primary font-medium' : 'text-muted-foreground'
                    }`}>
                      {item.label}
                    </span>
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
"use client";

import { MessageCircle, CreditCard } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HomeIcon, TenantsIcon, UnitsIcon } from '../shared/components/icons';

const navItems = [
  { icon: CreditCard, label: 'Payments', href: '/payments' },
  { icon: MessageCircle, label: 'Messages', href: '/sms' },
  { icon: HomeIcon, label: 'Home', href: '/home' },
  { icon: TenantsIcon, label: 'Tenants', href: '/tenants' },
  { icon: UnitsIcon, label: 'Units', href: '/units' },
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
            const isCenter = false
            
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
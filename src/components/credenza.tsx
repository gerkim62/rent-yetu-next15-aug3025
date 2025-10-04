
import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer';

// Hook to detect screen size
function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(false);

  useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addListener(listener);
    return () => media.removeListener(listener);
  }, [matches, query]);

  return matches;
}

// Credenza Component Types
interface CredenzaProps {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface CredenzaTriggerProps {
  children: React.ReactNode;
  asChild?: boolean;
}

interface CredenzaContentProps {
  children: React.ReactNode;
  className?: string;
}

interface CredenzaHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface CredenzaTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface CredenzaDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface CredenzaFooterProps {
  children: React.ReactNode;
  className?: string;
}

interface CredenzaCloseProps {
  children: React.ReactNode;
  asChild?: boolean;
}

interface CredenzaBodyProps {
  children: React.ReactNode;
  className?: string;
}

// Credenza Components
export function Credenza({ children, open, onOpenChange }: CredenzaProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {children}
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {children}
    </Drawer>
  );
}

export function CredenzaTrigger({ children, asChild }: CredenzaTriggerProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogTrigger asChild={asChild}>{children}</DialogTrigger>;
  }

  return <DrawerTrigger asChild={asChild}>{children}</DrawerTrigger>;
}

export function CredenzaContent({ children, className }: CredenzaContentProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return (
      <DialogContent className={className}>
        {children}
      </DialogContent>
    );
  }

  return <DrawerContent className={className}>{children}</DrawerContent>;
}

export function CredenzaHeader({ children, className }: CredenzaHeaderProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogHeader className={className}>{children}</DialogHeader>;
  }

  return <DrawerHeader className={className}>{children}</DrawerHeader>;
}

export function CredenzaTitle({ children, className }: CredenzaTitleProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogTitle className={className}>{children}</DialogTitle>;
  }

  return <DrawerTitle className={className}>{children}</DrawerTitle>;
}

export function CredenzaDescription({ children, className }: CredenzaDescriptionProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogDescription className={className}>{children}</DialogDescription>;
  }

  return <DrawerDescription className={className}>{children}</DrawerDescription>;
}

export function CredenzaFooter({ children, className }: CredenzaFooterProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogFooter className={className}>{children}</DialogFooter>;
  }

  return <DrawerFooter className={className}>{children}</DrawerFooter>;
}

export function CredenzaClose({ children, asChild }: CredenzaCloseProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <DialogTrigger asChild={asChild}>{children}</DialogTrigger>;
  }

  return <DrawerClose asChild={asChild}>{children}</DrawerClose>;
}

export function CredenzaBody({ children, className }: CredenzaBodyProps) {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <div className={className}>{children}</div>;
  }

  return <div className={`px-4 ${className || ''}`}>{children}</div>;
}
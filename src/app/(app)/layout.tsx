import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider
} from "@/components/ui/sidebar";
import { OrgSwitcherModal } from "@/components/org-switcher";
import AppHeader from "../../components/header";
import { WorkspaceNotification } from "@/components/workspace-notification";
import { ClientOnly } from "@/components/client-only";
import MobileBottomBar from "@/components/mobile-bottom-bar";
import { InstallPrompt } from "@/components/install-prompt";
import { Suspense } from "react";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div
          vaul-drawer-wrapper=""
          className="flex flex-1 flex-col gap-4 p-4 pb-4 pt-4 md:p-4 bg-background w-full sm:container mx-auto"
        >
          <Suspense fallback={null}>
            <OrgSwitcherModal />
          </Suspense>
          {children}
        </div>
      </SidebarInset>
      <ClientOnly>
      <WorkspaceNotification />
      <MobileBottomBar />
       <InstallPrompt />
      </ClientOnly>
    </SidebarProvider>
  );
}

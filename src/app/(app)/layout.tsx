import { AppSidebar } from "@/components/app-sidebar";
import {
  SidebarInset,
  SidebarProvider
} from "@/components/ui/sidebar";
import { OrgSwitcherModal } from "@/features/shared/components/org-switcher";
import AppHeader from "./_components/header";

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 ">
          <OrgSwitcherModal />
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}

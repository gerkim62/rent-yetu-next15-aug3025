"use client";

import { createContext, useContext } from "react";
import { toast } from "sonner";

interface RevokeAccessContextType {
  handleRevokeAccess: () => void;
}

const RevokeAccessContext = createContext<RevokeAccessContextType | null>(null);

export function RevokeAccessProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const handleRevokeAccess = () => {
    // Placeholder function - not implemented yet
    toast.info("Revoke access functionality will be implemented soon");
  };

  return (
    <RevokeAccessContext.Provider value={{ handleRevokeAccess }}>
      {children}
    </RevokeAccessContext.Provider>
  );
}

export function useRevokeAccess() {
  const context = useContext(RevokeAccessContext);
  if (!context) {
    throw new Error(
      "useRevokeAccess must be used within a RevokeAccessProvider"
    );
  }
  return context;
}

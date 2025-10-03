"use client";
/**
 * Hack to work around next.js hydration
 * @see https://github.com/uidotdev/usehooks/issues/218
 */
import { useIsClient } from "@uidotdev/usehooks";
import React from "react";

type ClientOnlyProps = {
  children: React.ReactNode;
  fallBack?: React.ReactNode;
};

export const ClientOnly: React.FC<ClientOnlyProps> = ({
  children,
  fallBack = null,
}) => {
  const isClient = useIsClient();

  // Render children if on client side, otherwise return null
  return isClient ? <>{children}</> : <>{fallBack}</>;
};
import type { MetadataRoute } from "next";
import { env } from "@/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = env.NEXT_PUBLIC_APP_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: [
          "/", // Landing page
          "/auth/", // Auth pages (sign-in, sign-up)
        ],
        disallow: [
          "/api/", // API routes
          "/**/dashboard/", // Dashboard pages
          "/**/properties/", // Properties management
          "/**/tenants/", // Tenants management
          "/**/units/", // Units management
          "/**/payments/", // Payments
          "/**/rent/", // Rent management
          "/**/expenses/", // Expenses
          "/**/maintenance-requests/", // Maintenance
          "/**/documents/", // Documents
          "/**/extra-charges/", // Extra charges
          "/**/discounts/", // Discounts
          "/**/sms/", // SMS
          "/**/activity-log/", // Activity logs
          "/**/profile/", // User profiles
          "/**/settings/", // Settings
          "/**/subscription/", // Subscriptions
          "/**/access-control/", // Access control
          "/**/removed-tenants/", // Removed tenants
          "/**/switch-workspace/", // Workspace switching
          "/**/seed/", // Seed data
          "/onboarding/", // Onboarding flows
          "/accept-invitation/", // Invitation acceptance
          "/go/", // URL shortener redirects
          "/_next/", // Next.js internals
        ],
      },
      {
        userAgent: "Googlebot",
        allow: "/",
        disallow: [
          "/api/",
          "/**/dashboard/",
          "/**/properties/",
          "/**/tenants/",
          "/**/units/",
          "/**/payments/",
          "/**/rent/",
          "/**/expenses/",
          "/**/maintenance-requests/",
          "/**/documents/",
          "/**/extra-charges/",
          "/**/discounts/",
          "/**/sms/",
          "/**/activity-log/",
          "/**/profile/",
          "/**/settings/",
          "/**/subscription/",
          "/**/access-control/",
          "/**/removed-tenants/",
          "/**/switch-workspace/",
          "/**/seed/",
          "/onboarding/",
          "/accept-invitation/",
          "/go/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}

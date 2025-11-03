import { app } from "@/shared/constants/app";
import { env } from "@/env";
import type { WithContext, Organization, SoftwareApplication, BreadcrumbList } from "schema-dts";

/**
 * Safely stringify JSON-LD to prevent XSS attacks
 * Replaces < with \u003c to prevent script injection
 */
export function safeJsonLd<T>(data: T): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function getOrganizationSchema(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: app.name,
    description: app.description,
    url: env.NEXT_PUBLIC_APP_URL,
    logo: `${env.NEXT_PUBLIC_APP_URL}/logo.png`,
    contactPoint: {
      "@type": "ContactPoint",
      telephone: app.contact.phoneNumbers.support,
      contactType: "customer support",
      email: app.contact.emails.support,
      availableLanguage: ["English"],
    },
    sameAs: [app.contact.socialMedia.whatsapp],
  };
}

export function getWebApplicationSchema(): WithContext<SoftwareApplication> {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: app.name,
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web Browser",
    description: app.description,
    url: env.NEXT_PUBLIC_APP_URL,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "KES",
    },
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: "5",
      ratingCount: "1",
    },
  };
}

export function getBreadcrumbSchema(
  items: Array<{ name: string; url: string }>
): WithContext<BreadcrumbList> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

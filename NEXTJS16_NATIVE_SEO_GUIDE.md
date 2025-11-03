# 🚀 Next.js 16 Native SEO Implementation Guide

**100% Native - Zero Third-Party Dependencies**

**Project:** RentYetu - Rental Management System  
**Framework:** Next.js 16.0.1 (App Router)  
**Goal:** 100% SEO-ability using only Next.js built-in features

---

## 📚 Table of Contents

1. [Core Metadata API](#1-core-metadata-api)
2. [Open Graph & Twitter Cards](#2-open-graph--twitter-cards)
3. [Dynamic Metadata](#3-dynamic-metadata)
4. [robots.txt Implementation](#4-robotstxt-implementation)
5. [Sitemap Generation](#5-sitemap-generation)
6. [JSON-LD Structured Data](#6-json-ld-structured-data)
7. [Dynamic OG Images](#7-dynamic-og-images)
8. [Favicon & Icons](#8-favicon--icons)
9. [Canonical URLs & Alternates](#9-canonical-urls--alternates)
10. [Complete Examples](#10-complete-examples)

---

## 1. Core Metadata API

### 🎯 Basic Metadata Object

Next.js 16 provides a comprehensive `Metadata` type that covers all SEO needs.

**File:** `src/app/layout.tsx`

```typescript
import type { Metadata } from "next";
import { env } from "@/env";
import { app } from "@/shared/constants/app";

// Set the base URL for all metadata
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),

  // Title configuration
  title: {
    default: `${app.name} | ${app.short_description}`,
    template: `%s | ${app.name}`, // Used by child pages
  },

  // Essential meta tags
  description: app.description,

  keywords: [
    "rental management",
    "property management",
    "tenant management",
    "landlord software",
    "rent collection",
    "property tracking",
    "maintenance requests",
    "rental payments",
    "Kenya property management",
  ],

  // Author & creator
  authors: [{ name: "RentYetu Team" }],
  creator: "RentYetu",
  publisher: "RentYetu",

  // App metadata
  applicationName: app.name,

  // Referrer policy
  referrer: "origin-when-cross-origin",

  // Color scheme
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],

  // Viewport (moved to generateViewport in Next.js 14+)
  // See generateViewport example below

  // Icons
  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-touch-icon.png",
  },

  // Manifest
  manifest: "/site.webmanifest",

  // Open Graph (see dedicated section)
  openGraph: {
    type: "website",
    locale: "en_US",
    url: env.NEXT_PUBLIC_APP_URL,
    siteName: app.name,
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${app.name} - ${app.short_description}`,
      },
    ],
  },

  // Twitter Card
  twitter: {
    card: "summary_large_image",
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: ["/twitter-image.png"],
    creator: "@rentyetu", // Your Twitter handle
    site: "@rentyetu",
  },

  // Robots
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  // Verification (add after getting codes)
  verification: {
    google: "your-google-verification-code",
    // yandex: "your-yandex-code",
    // bing: "your-bing-code",
  },
};
```

### 🎯 Viewport Configuration (Separate in Next.js 14+)

```typescript
import type { Viewport } from "next";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};
```

---

## 2. Open Graph & Twitter Cards

### 🎯 Complete OG Configuration

```typescript
// In your layout.tsx or page.tsx
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),

  openGraph: {
    // Basic OG
    type: "website", // or "article", "profile", etc.
    url: env.NEXT_PUBLIC_APP_URL,
    title: "Your Page Title",
    description: "Your page description",
    siteName: app.name,
    locale: "en_US",

    // Images (critical for social sharing)
    images: [
      {
        url: "/og-image.png", // 1200x630px recommended
        width: 1200,
        height: 630,
        alt: "Image description",
        type: "image/png",
      },
      // Multiple images for different contexts
      {
        url: "/og-image-square.png", // 1200x1200px
        width: 1200,
        height: 1200,
        alt: "Square image for some platforms",
      },
    ],

    // Optional: Videos
    videos: [
      {
        url: "https://example.com/video.mp4",
        width: 1920,
        height: 1080,
      },
    ],

    // Optional: Audio
    audio: [
      {
        url: "https://example.com/audio.mp3",
      },
    ],
  },

  // Twitter Card (inherits from OG if not specified)
  twitter: {
    card: "summary_large_image", // or "summary", "app", "player"
    site: "@rentyetu", // Site's Twitter handle
    creator: "@rentyetu", // Content creator's handle
    title: "Your Page Title",
    description: "Your page description",
    images: ["/twitter-image.png"], // 1200x600px recommended

    // For app card type
    // app: {
    //   name: "App Name",
    //   id: {
    //     iphone: "app-id",
    //     ipad: "app-id",
    //     googleplay: "app-id",
    //   },
    //   url: {
    //     iphone: "app-url",
    //     ipad: "app-url",
    //   },
    // },
  },
};
```

### 🎯 OG Image Specifications

| Platform     | Recommended Size | Aspect Ratio | Format  |
| ------------ | ---------------- | ------------ | ------- |
| **Facebook** | 1200x630px       | 1.91:1       | PNG/JPG |
| **Twitter**  | 1200x600px       | 2:1          | PNG/JPG |
| **LinkedIn** | 1200x627px       | 1.91:1       | PNG/JPG |
| **WhatsApp** | 1200x630px       | 1.91:1       | PNG/JPG |
| **Discord**  | 1200x630px       | 1.91:1       | PNG/JPG |

---

## 3. Dynamic Metadata

### 🎯 Using generateMetadata for Dynamic Pages

Perfect for blog posts, product pages, user profiles, etc.

**File:** `src/app/properties/[id]/page.tsx`

```typescript
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/prisma";

// Cache the database query
const getProperty = cache(async (id: string) => {
  const property = await db.property.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      description: true,
      address: true,
      image: true,
      updatedAt: true,
    },
  });

  if (!property) return null;
  return property;
});

// Generate metadata dynamically
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) {
    return {
      title: "Property Not Found",
    };
  }

  return {
    title: property.name,
    description: property.description || `View details for ${property.name}`,

    keywords: [
      "rental property",
      property.name,
      property.address.city,
      "property management",
    ],

    openGraph: {
      title: property.name,
      description: property.description || `View details for ${property.name}`,
      url: `/properties/${property.id}`,
      type: "article",
      images: [
        {
          url: property.image || "/default-property.png",
          width: 1200,
          height: 630,
          alt: property.name,
        },
      ],
      modifiedTime: property.updatedAt.toISOString(),
    },

    twitter: {
      card: "summary_large_image",
      title: property.name,
      description: property.description || `View details for ${property.name}`,
      images: [property.image || "/default-property.png"],
    },
  };
}

// Page component (uses same cached query)
export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) notFound();

  return (
    <div>
      <h1>{property.name}</h1>
      <p>{property.description}</p>
    </div>
  );
}
```

### 🎯 Merging Metadata

Child metadata automatically merges with parent metadata:

```typescript
// Root layout has base metadata
// Child page only needs to override specific fields
export const metadata: Metadata = {
  title: "Specific Page Title", // Overrides default
  description: "Specific description", // Overrides default
  // Other fields are inherited from root layout
};
```

---

## 4. robots.txt Implementation

### 🎯 Static robots.txt (Simple)

**File:** `public/robots.txt`

```txt
User-agent: *
Allow: /
Disallow: /api/
Disallow: /admin/
Disallow: /_next/
Disallow: /onboarding/
Disallow: /auth/

Sitemap: https://yourdomain.com/sitemap.xml
```

### 🎯 Dynamic robots.ts (Recommended)

**File:** `src/app/robots.ts`

```typescript
import type { MetadataRoute } from "next";
import { env } from "@/env";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = env.NEXT_PUBLIC_APP_URL;

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/properties", "/about", "/contact", "/pricing", "/blog"],
        disallow: [
          "/api/*",
          "/admin/*",
          "/_next/*",
          "/onboarding/*",
          "/auth/*",
          "/workspace/*",
          "/(app)/*", // Protected app routes
        ],
      },
      // Specific rule for Google
      {
        userAgent: "Googlebot",
        allow: ["/"],
        disallow: ["/api/*", "/admin/*"],
      },
      // Block bad bots
      {
        userAgent: ["AhrefsBot", "SemrushBot", "MJ12bot", "DotBot"],
        disallow: ["/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}
```

**Output:** Accessible at `/robots.txt`

---

## 5. Sitemap Generation

### 🎯 Static Sitemap (Simple)

**File:** `src/app/sitemap.ts`

```typescript
import type { MetadataRoute } from "next";
import { env } from "@/env";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = env.NEXT_PUBLIC_APP_URL;
  const currentDate = new Date();

  return [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: currentDate,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/pricing`,
      lastModified: currentDate,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];
}
```

### 🎯 Dynamic Sitemap (With Database)

```typescript
import type { MetadataRoute } from "next";
import { env } from "@/env";
import { db } from "@/lib/prisma";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = env.NEXT_PUBLIC_APP_URL;

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  // Dynamic: Blog posts
  const posts = await db.post.findMany({
    where: { published: true },
    select: { slug: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  const postPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Dynamic: Properties (if public)
  const properties = await db.property.findMany({
    where: { published: true },
    select: { id: true, updatedAt: true },
    orderBy: { updatedAt: "desc" },
  });

  const propertyPages: MetadataRoute.Sitemap = properties.map((property) => ({
    url: `${baseUrl}/properties/${property.id}`,
    lastModified: property.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticPages, ...postPages, ...propertyPages];
}

// Optional: Revalidate every hour
export const revalidate = 3600;
```

### 🎯 Multiple Sitemaps (Large Sites)

For sites with >50,000 URLs:

**File:** `src/app/sitemap.ts`

```typescript
import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://example.com/sitemap-0.xml",
    },
    {
      url: "https://example.com/sitemap-1.xml",
    },
  ];
}
```

**File:** `src/app/sitemap-[id]/route.ts`

```typescript
import { db } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const id = parseInt(params.id);
  const pageSize = 50000;
  const skip = id * pageSize;

  const posts = await db.post.findMany({
    skip,
    take: pageSize,
    select: { slug: true, updatedAt: true },
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${posts
  .map(
    (post) => `
  <url>
    <loc>https://example.com/blog/${post.slug}</loc>
    <lastmod>${post.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>
`
  )
  .join("")}
</urlset>`;

  return new Response(sitemap, {
    headers: {
      "Content-Type": "application/xml",
    },
  });
}
```

**Output:** Accessible at `/sitemap.xml`

---

## 6. JSON-LD Structured Data

### 🎯 What is JSON-LD?

JSON-LD (JavaScript Object Notation for Linked Data) is structured data that helps search engines understand your content better. It enables rich snippets, knowledge panels, and better search visibility.

### 🎯 Implementation Method

Next.js recommends adding JSON-LD as a `<script>` tag in your components.

**⚠️ Security Warning:** Use `JSON.stringify` with sanitization to prevent XSS attacks.

### 🎯 Helper Function for Safe JSON-LD

**File:** `src/lib/json-ld.ts`

```typescript
/**
 * Safely stringify JSON-LD to prevent XSS attacks
 * Replaces < with \u003c to prevent script injection
 */
export function safeJsonLd<T>(data: T): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
```

### 🎯 Organization Schema

**File:** `src/lib/structured-data/organization.ts`

```typescript
import { app } from "@/shared/constants/app";
import { env } from "@/env";
import type { WithContext, Organization } from "schema-dts";

export function getOrganizationSchema(): WithContext<Organization> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: app.name,
    description: app.description,
    url: env.NEXT_PUBLIC_APP_URL,
    logo: `${env.NEXT_PUBLIC_APP_URL}/logo-large.png`,

    contactPoint: {
      "@type": "ContactPoint",
      email: app.contact.emails.support,
      telephone: app.contact.phoneNumbers.support,
      contactType: "Customer Support",
      areaServed: "KE",
      availableLanguage: ["English"],
    },

    sameAs: [
      app.contact.socialMedia.whatsapp,
      // Add other social media URLs
      // "https://twitter.com/rentyetu",
      // "https://facebook.com/rentyetu",
      // "https://linkedin.com/company/rentyetu",
    ],

    address: {
      "@type": "PostalAddress",
      addressCountry: "KE",
      // Add full address if available
    },
  };
}
```

### 🎯 WebApplication Schema

```typescript
import { app } from "@/shared/constants/app";
import { env } from "@/env";
import type { WithContext, SoftwareApplication } from "schema-dts";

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
      ratingValue: "4.8",
      ratingCount: "100",
      reviewCount: "80",
    },
  };
}
```

### 🎯 BreadcrumbList Schema

```typescript
import type { WithContext, BreadcrumbList } from "schema-dts";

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
```

### 🎯 Adding JSON-LD to Layout

**File:** `src/app/layout.tsx`

```typescript
import { safeJsonLd } from "@/lib/json-ld";
import {
  getOrganizationSchema,
  getWebApplicationSchema,
} from "@/lib/structured-data/organization";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const organizationSchema = getOrganizationSchema();
  const webAppSchema = getWebApplicationSchema();

  return (
    <html lang="en">
      <head>
        {/* Organization Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(organizationSchema),
          }}
        />

        {/* WebApplication Schema */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(webAppSchema),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 🎯 Page-Specific JSON-LD

**File:** `src/app/properties/[id]/page.tsx`

```typescript
import { safeJsonLd } from "@/lib/json-ld";
import type { WithContext, Product } from "schema-dts";

export default async function PropertyPage({ params }: { params: { id: string } }) {
  const property = await getProperty(params.id);

  const productSchema: WithContext<Product> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: property.name,
    description: property.description,
    image: property.image,

    offers: {
      "@type": "Offer",
      price: property.rent,
      priceCurrency: "KES",
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(productSchema),
        }}
      />

      <div>{/* Page content */}</div>
    </>
  );
}
```

### 🎯 Common Schema Types

Install types (optional but recommended):

```bash
pnpm add -D schema-dts
```

Common schemas to implement:

1. **Organization** - Company/Business info
2. **LocalBusiness** - Physical business location
3. **WebApplication** - Software/App info
4. **BreadcrumbList** - Navigation breadcrumbs
5. **Article** - Blog posts/articles
6. **Product** - Products/services
7. **FAQPage** - FAQ sections
8. **HowTo** - Tutorial/guide content
9. **Person** - Author/team member profiles
10. **Review** - User reviews

---

## 7. Dynamic OG Images

### 🎯 Static OG Image (Simple)

Place images in the app directory:

- `app/opengraph-image.png` (1200x630px)
- `app/twitter-image.png` (1200x600px)

Next.js automatically detects and uses them.

### 🎯 Dynamic OG Image Generation

Use `ImageResponse` from `next/og` to generate images dynamically.

**File:** `src/app/properties/[id]/opengraph-image.tsx`

```typescript
import { ImageResponse } from "next/og";
import { getProperty } from "@/lib/data";

// Image metadata
export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

// Image generation
export default async function Image({
  params,
}: {
  params: { id: string };
}) {
  const property = await getProperty(params.id);

  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 128,
          background: "linear-gradient(to bottom right, #1e3a8a, #3b82f6)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          padding: "40px",
        }}
      >
        {/* Logo */}
        <div
          style={{
            fontSize: 48,
            marginBottom: 20,
          }}
        >
          🏠 RentYetu
        </div>

        {/* Property Name */}
        <div
          style={{
            fontSize: 72,
            fontWeight: "bold",
            textAlign: "center",
            maxWidth: "90%",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {property.name}
        </div>

        {/* Property Details */}
        <div
          style={{
            fontSize: 36,
            marginTop: 20,
            opacity: 0.9,
          }}
        >
          {property.city} • KES {property.rent}/mo
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
```

### 🎯 Custom Fonts in OG Images

```typescript
import { ImageResponse } from "next/og";

export default async function Image() {
  // Load custom font
  const fontData = await fetch(
    new URL("../../../fonts/Inter-Bold.ttf", import.meta.url)
  ).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          fontFamily: "Inter",
          // ... rest of styles
        }}
      >
        Your content
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        {
          name: "Inter",
          data: fontData,
          style: "normal",
          weight: 700,
        },
      ],
    }
  );
}
```

**Output:** Accessible at `/properties/[id]/opengraph-image`

---

## 8. Favicon & Icons

### 🎯 File-based Icons (Recommended)

Place these files in your `app` directory:

```
app/
  favicon.ico           # Fallback icon
  icon.png              # Generic icon
  icon.svg              # Vector icon (preferred)
  apple-icon.png        # Apple touch icon
```

Next.js automatically detects and uses them.

### 🎯 Programmatic Icon Generation

**File:** `src/app/icon.tsx`

```typescript
import { ImageResponse } from "next/og";

export const size = {
  width: 32,
  height: 32,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: "#3b82f6",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          borderRadius: "20%",
        }}
      >
        R
      </div>
    ),
    {
      ...size,
    }
  );
}
```

### 🎯 Multiple Icon Sizes

```typescript
// src/app/icon.tsx
export function generateImageMetadata() {
  return [
    {
      contentType: "image/png",
      size: { width: 32, height: 32 },
      id: "small",
    },
    {
      contentType: "image/png",
      size: { width: 48, height: 48 },
      id: "medium",
    },
    {
      contentType: "image/png",
      size: { width: 72, height: 72 },
      id: "large",
    },
  ];
}

export default function Icon({ id }: { id: string }) {
  // Generate icon based on id (small, medium, large)
  return new ImageResponse(/* ... */);
}
```

---

## 9. Canonical URLs & Alternates

### 🎯 Canonical URLs

Prevent duplicate content issues:

```typescript
export const metadata: Metadata = {
  metadataBase: new URL("https://yourdomain.com"),

  // Canonical URL (relative to metadataBase)
  alternates: {
    canonical: "/properties/123",
  },
};
```

### 🎯 Multi-language Support

```typescript
export const metadata: Metadata = {
  alternates: {
    canonical: "/",

    // Language alternates
    languages: {
      "en-US": "/en-US",
      "es-ES": "/es-ES",
      "sw-KE": "/sw-KE",
    },
  },
};
```

### 🎯 Mobile-Specific URLs

```typescript
export const metadata: Metadata = {
  alternates: {
    canonical: "/",

    // Mobile-specific URL
    media: {
      "only screen and (max-width: 600px)": "https://m.example.com",
    },
  },
};
```

---

## 10. Complete Examples

### 🎯 Example 1: Root Layout (Full SEO)

**File:** `src/app/layout.tsx`

```typescript
import type { Metadata, Viewport } from "next";
import { env } from "@/env";
import { app } from "@/shared/constants/app";
import { safeJsonLd } from "@/lib/json-ld";
import {
  getOrganizationSchema,
  getWebApplicationSchema,
} from "@/lib/structured-data";

// Viewport configuration
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// Metadata configuration
export const metadata: Metadata = {
  metadataBase: new URL(env.NEXT_PUBLIC_APP_URL),

  title: {
    default: `${app.name} | ${app.short_description}`,
    template: `%s | ${app.name}`,
  },

  description: app.description,

  keywords: [
    "rental management",
    "property management",
    "tenant management",
    "landlord software",
    "Kenya",
  ],

  authors: [{ name: "RentYetu Team" }],
  creator: "RentYetu",
  publisher: "RentYetu",
  applicationName: app.name,

  referrer: "origin-when-cross-origin",
  colorScheme: "light dark",

  icons: {
    icon: [
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },

  manifest: "/site.webmanifest",

  openGraph: {
    type: "website",
    locale: "en_US",
    url: env.NEXT_PUBLIC_APP_URL,
    siteName: app.name,
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: `${app.name} - ${app.short_description}`,
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: `${app.name} | ${app.short_description}`,
    description: app.description,
    images: ["/twitter-image.png"],
    creator: "@rentyetu",
    site: "@rentyetu",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },

  verification: {
    google: "your-verification-code",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(getOrganizationSchema()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: safeJsonLd(getWebApplicationSchema()),
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
```

### 🎯 Example 2: Dynamic Product Page

**File:** `src/app/properties/[id]/page.tsx`

```typescript
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { safeJsonLd } from "@/lib/json-ld";
import type { WithContext, Product } from "schema-dts";

const getProperty = cache(async (id: string) => {
  // Database query
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) {
    return { title: "Property Not Found" };
  }

  return {
    title: property.name,
    description: property.description,

    openGraph: {
      title: property.name,
      description: property.description,
      url: `/properties/${id}`,
      type: "article",
      images: [
        {
          url: property.image || "/default.png",
          width: 1200,
          height: 630,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: property.name,
      description: property.description,
      images: [property.image || "/default.png"],
    },
  };
}

export default async function PropertyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const property = await getProperty(id);

  if (!property) notFound();

  const productSchema: WithContext<Product> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: property.name,
    description: property.description,
    image: property.image,
    offers: {
      "@type": "Offer",
      price: property.rent,
      priceCurrency: "KES",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(productSchema),
        }}
      />

      <div>
        <h1>{property.name}</h1>
        <p>{property.description}</p>
      </div>
    </>
  );
}
```

---

## 📊 Testing & Validation

### 🧪 Testing Tools

1. **Google Rich Results Test**
   - URL: https://search.google.com/test/rich-results
   - Tests: Structured data, rich snippets

2. **Facebook Sharing Debugger**
   - URL: https://developers.facebook.com/tools/debug/
   - Tests: Open Graph tags

3. **Twitter Card Validator**
   - URL: https://cards-dev.twitter.com/validator
   - Tests: Twitter Card tags

4. **LinkedIn Post Inspector**
   - URL: https://www.linkedin.com/post-inspector/
   - Tests: OG tags for LinkedIn

5. **Schema Markup Validator**
   - URL: https://validator.schema.org/
   - Tests: JSON-LD structured data

6. **Google Lighthouse**
   - Built into Chrome DevTools
   - Tests: SEO score, performance, accessibility

### ✅ Pre-Launch Checklist

- [ ] All pages have unique titles
- [ ] All pages have descriptions (<160 chars)
- [ ] metadataBase is set correctly
- [ ] OG images exist and are correct size (1200x630px)
- [ ] Twitter images exist (1200x600px)
- [ ] robots.txt allows/disallows correct paths
- [ ] Sitemap includes all public pages
- [ ] JSON-LD schemas are valid
- [ ] Canonical URLs are set
- [ ] Mobile-friendly (responsive design)
- [ ] Page load speed is optimized
- [ ] All images have alt text
- [ ] Heading hierarchy is correct (h1 -> h6)
- [ ] Internal linking is implemented
- [ ] External links have rel="noopener"
- [ ] Favicon exists and loads
- [ ] Google Search Console is set up
- [ ] Analytics is implemented

---

## 🎯 Key Takeaways

1. **Use Native Next.js Features** - Zero dependencies needed
2. **metadataBase is Critical** - Set it in root layout
3. **Dynamic Pages Need generateMetadata** - For unique content
4. **JSON-LD Requires Sanitization** - Use `replace(/</g, "\\u003c")`
5. **OG Images Matter** - 1200x630px for best results
6. **Test Everything** - Use validation tools before launch
7. **Robots & Sitemap are Essential** - For crawlability
8. **Mobile-First** - Always test on mobile devices

---

## 📚 Additional Resources

- [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js File Conventions](https://nextjs.org/docs/app/api-reference/file-conventions/metadata)
- [Schema.org Documentation](https://schema.org/)
- [Open Graph Protocol](https://ogp.me/)
- [Twitter Cards Guide](https://developer.twitter.com/en/docs/twitter-for-websites/cards/overview/abouts-cards)

---

**Last Updated:** November 3, 2025  
**Next.js Version:** 16.0.1  
**100% Native - Zero Third-Party Dependencies** ✅

import { ImageResponse } from "next/og";
import { app } from "@/shared/constants/app";

export const runtime = "edge";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  // Fetch the logo
  const logoUrl = new URL("/logo-large.png", process.env["NEXT_PUBLIC_APP_URL"] ?? "http://localhost:3000");
  const logoData = await fetch(logoUrl).then((res) => res.arrayBuffer());
  const logoBase64 = Buffer.from(logoData).toString("base64");
  const logoSrc = `data:image/png;base64,${logoBase64}`;

  return new ImageResponse(
    (
      <div
        style={{
          background: "#1e1e1e", // Dark background
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Decorative background elements */}
        <div
          style={{
            position: "absolute",
            top: "-10%",
            right: "-5%",
            width: "40%",
            height: "60%",
            background: "radial-gradient(circle, rgba(204, 157, 102, 0.15) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: "-15%",
            left: "-5%",
            width: "50%",
            height: "50%",
            background: "radial-gradient(circle, rgba(204, 157, 102, 0.1) 0%, transparent 70%)",
            borderRadius: "50%",
          }}
        />

        {/* Logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          alt="Logo"
          width={120}
          height={120}
          style={{
            marginBottom: 32,
          }}
        />

        {/* Title */}
        <h1
          style={{
            fontSize: 72,
            fontWeight: 800,
            marginBottom: 20,
            color: "#e8e8e8",
            letterSpacing: "-0.02em",
            lineHeight: 1,
            textAlign: "center",
          }}
        >
          {app.name}
        </h1>

        {/* Description */}
        <p
          style={{
            fontSize: 32,
            color: "#a0a0a0",
            margin: 0,
            fontWeight: 500,
            lineHeight: 1.4,
            maxWidth: "700px",
            textAlign: "center",
          }}
        >
          {app.short_description}
        </p>

        {/* Accent line */}
        <div
          style={{
            width: "100px",
            height: "5px",
            background: "#cc9d66",
            borderRadius: "3px",
            marginTop: "28px",
          }}
        />
      </div>
    ),
    {
      ...size,
    }
  );
}

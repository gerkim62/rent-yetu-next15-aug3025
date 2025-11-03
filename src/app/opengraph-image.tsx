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
          background: "#1e1e1e", // Claude dark background
          width: "100%",
          height: "100%",
          display: "flex",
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
            background: "radial-gradient(circle, rgba(204, 157, 102, 0.15) 0%, transparent 70%)", // Claude accent with opacity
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

        {/* Content card */}
        <div
          style={{
            background: "#2a2a2a", // Claude card background
            borderRadius: "24px",
            padding: "80px 100px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            boxShadow: "0 20px 60px rgba(0, 0, 0, 0.5)",
            border: "1px solid #3a3a3a", // Subtle border
            maxWidth: "900px",
          }}
        >
          {/* Logo with glow effect */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: "10px",
              background: "transparent", // Claude accent (warm copper/gold)
              borderRadius: "50%",
              padding: "24px",
             
            }}
          >
            <img
              src={logoSrc}
              alt="Logo"
              width={150}
              height={150}
            
            />
          </div>

          {/* Title */}
          <h1
            style={{
              fontSize: 84,
              fontWeight: 800,
              marginBottom: 24,
              color: "#e8e8e8", // Claude text color
              letterSpacing: "-0.02em",
              lineHeight: 1,
            }}
          >
            {app.name}
          </h1>

          {/* Description */}
          <p
            style={{
              fontSize: 36,
              color: "#a0a0a0", // Claude muted text
              margin: 0,
              fontWeight: 500,
              lineHeight: 1.4,
              maxWidth: "700px",
            }}
          >
            {app.short_description}
          </p>

          {/* Accent line */}
          <div
            style={{
              width: "120px",
              height: "6px",
              background: "#cc9d66", // Claude accent
              borderRadius: "3px",
              marginTop: "32px",
            }}
          />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
import { ImageResponse } from "next/og";
import { app } from "@/shared/constants/app";

export const runtime = "edge";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 128,
          background: "linear-gradient(to bottom right, #1e293b, #0f172a)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          color: "white",
          padding: "80px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <h1
            style={{
              fontSize: 96,
              fontWeight: "bold",
              marginBottom: 20,
              background: "linear-gradient(to right, #60a5fa, #3b82f6)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            {app.name}
          </h1>
          <p
            style={{
              fontSize: 40,
              color: "#94a3b8",
              margin: 0,
            }}
          >
            {app.short_description}
          </p>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}

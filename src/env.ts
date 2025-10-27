import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

export const env = createEnv({
  server: {
    DATABASE_URL: z.url(),
    BETTER_AUTH_SECRET: z.string(),
    BETTER_AUTH_URL: z.url(),
    GOOGLE_CLIENT_ID: z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
    GMAIL_USER: z.email(),
    GOOGLE_APP_PASSWORD: z.string(),
    UMS_API_KEY: z.string(),
    UMS_APP_ID: z.string(),
    UMS_SENDER_ID: z.string(),
    UPLOADTHING_TOKEN: z.string(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z.url(),
  },
  runtimeEnv: {
    DATABASE_URL: process.env["DATABASE_URL"],

    BETTER_AUTH_SECRET: process.env["BETTER_AUTH_SECRET"],
    BETTER_AUTH_URL: process.env["BETTER_AUTH_URL"],

    GOOGLE_CLIENT_ID: process.env["GOOGLE_CLIENT_ID"],
    GOOGLE_CLIENT_SECRET: process.env["GOOGLE_CLIENT_SECRET"],

    GMAIL_USER: process.env["GMAIL_USER"],
    GOOGLE_APP_PASSWORD: process.env["GOOGLE_APP_PASSWORD"],

    UMS_API_KEY: process.env["UMS_API_KEY"],
    UMS_APP_ID: process.env["UMS_APP_ID"],
    UMS_SENDER_ID: process.env["UMS_SENDER_ID"],

    UPLOADTHING_TOKEN: process.env["UPLOADTHING_TOKEN"],

    NEXT_PUBLIC_APP_URL: process.env["NEXT_PUBLIC_APP_URL"],
  },
});

export default env;

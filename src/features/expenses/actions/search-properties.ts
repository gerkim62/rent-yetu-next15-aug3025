"use server";

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import z from "zod";

const searchProperties = actionClient
  .use(authorize({ property: ["read"] }))
  .inputSchema(
    z.object({
      query: z.string().min(1, "Query must be at least 1 character long"),
    })
  )
  .action(async ({ parsedInput }) => {
    const { query } = parsedInput;
    // Simulate a search operation (replace with actual search logic)
    const results = [
      { id: 1, name: "Property A" },
      { id: 2, name: "Property B" },
    ].filter((property) =>
      property.name.toLowerCase().includes(query.toLowerCase())
    );
    return {
      success: true,
      logged: false,
      message: "Search completed",
      pagination: false,
      payload: results,
    };
  });

export { searchProperties };

import actionClient from "@/lib/safe-action";
import { authorize } from "@/lib/safe-action/middlewares";
import { addPropertySchema } from "../schemas/add-property";
import { after } from "next/server";

const addProperty = actionClient
  .use(
    authorize({
      property: ["write"],
    })
  )
  .inputSchema(addPropertySchema)
  .action(async ({ parsedInput, ctx }) => {
    if (!ctx.permitted) {

        after(() => {
            await logUnauthorizedAccess(ctx);
        });

      return {
        success: false,
        message: "You are not authorized to perform this action",
      };
    }
  });

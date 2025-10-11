"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";
import type { BulkUploadWizardType } from "./_internal-index";

// dynamic() erases generics, so we cast back to the proper type
/* eslint-disable @typescript-eslint/consistent-type-assertions */
const BulkUploadWizard = dynamic(
    () => import("./_internal-index").then((mod) => mod.BulkUploadWizardInternal),
    {
        ssr: false,
        loading: () => <Loader2 className="animate-spin" />,
    }

    //  see https://github.com/vercel/next.js/discussions/34088
) as BulkUploadWizardType;
/* eslint-enable @typescript-eslint/consistent-type-assertions */

export { BulkUploadWizard };

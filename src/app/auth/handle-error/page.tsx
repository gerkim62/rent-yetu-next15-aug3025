import { redirect } from "next/navigation";

export default async function HandleErrorPage({
    searchParams,
}: PageProps<"/auth/handle-error">) {
    const params = await searchParams;
    const error = typeof params['error'] === "string" ? params['error'] : undefined;

    // Build query string from all params
    const query = new URLSearchParams(
        Object.entries(params).reduce((acc: Record<string, string>, [key, value]) => {
            if (value) acc[key] = value.toString();
            return acc;
        }, {})
    );

    if (error === "please_restart_the_process") {
        // Redirect to home for this specific error, preserving all query params
        redirect(`/home?${query.toString()}`);
    }

    // Redirect to default error page for other errors, preserving all query params
    redirect(`/api/auth/error?${query.toString()}`);
}

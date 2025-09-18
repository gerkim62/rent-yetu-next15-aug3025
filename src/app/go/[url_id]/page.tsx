import { fromBase36 } from "@/lib/utils";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

type Props = PageProps<"/go/[url_id]">;

export default async function Page({ params }: Props) {
  const { url_id } = await params;

  const id = fromBase36(url_id);

  if (isNaN(id)) {
    notFound();
  }

  const data = await prisma.shortenedURL.findUnique({
    where: { id },
  });

  if (!data) {
    notFound();
  }

  // @ts-expect-error if url is invalid, it will show 404 anyway
  redirect(data.url);
}

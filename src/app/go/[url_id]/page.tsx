import { fromBase36 } from "@/lib/utils";


type Props = PageProps<"/go/[url_id]">;

export default async function Page({ params }: Props) {
  const { url_id } =await params;

  const id = fromBase36(url_id);

  console.log(id)
  

  return null;
}

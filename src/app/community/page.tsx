import Collection from "@/components/blog/Collection";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({ title: "Community · Prasant Kumar Sahu", path: "/community" });
export default async function Page({ searchParams }: PageProps<"/community">) {
    const { tag } = await searchParams;
    return <Collection section="community" tag={typeof tag === "string" ? tag : ""} />;
}

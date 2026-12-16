import Collection from "@/components/blog/Collection";
import { pageMetadata } from "@/lib/seo";
const page = pageMetadata({ title: "Blogs · Prasant Kumar Sahu", path: "/blogs" });
export const metadata = { ...page, alternates: { ...page.alternates, types: { "application/rss+xml": "/rss.xml" } } };
export default async function Page({ searchParams }: PageProps<"/blogs">) {
    const { tag } = await searchParams;
    return <Collection section="blog" tag={typeof tag === "string" ? tag : ""} />;
}

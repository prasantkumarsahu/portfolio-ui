import Collection from "@/components/blog/Collection";
export default async function Page({ params }: PageProps<"/author/[id]">) {
    return <Collection author={(await params).id} />;
}

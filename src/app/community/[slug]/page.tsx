import { articlePage, articleMetadata } from "@/components/blog/ArticlePage";
type Props = PageProps<"/community/[slug]">;
export async function generateMetadata({ params }: Props) {
    return articleMetadata("community", (await params).slug);
}
export default async function Page({ params }: Props) {
    return articlePage("community", (await params).slug);
}

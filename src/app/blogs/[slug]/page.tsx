import { articlePage, articleMetadata } from "@/components/blog/ArticlePage";
type Props = PageProps<"/blogs/[slug]">;
export async function generateMetadata({ params }: Props) {
    return articleMetadata("blog", (await params).slug);
}
export default async function Page({ params }: Props) {
    return articlePage("blog", (await params).slug);
}

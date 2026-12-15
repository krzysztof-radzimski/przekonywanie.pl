import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchive from "@/components/BlogArchive";
import { site } from "@/content/site";
import { blogCategoryHref, categorySlug, getBlogCategories, getBlogEntries } from "@/lib/blog";

type Props = { params: Promise<{ slug: string }> };
const getCategories = () => getBlogCategories(getBlogEntries().filter(entry => entry.kind === "posts"));

export const dynamicParams = false;

export function generateStaticParams() {
  return getCategories().map(name => ({ slug: categorySlug(name) }));
}

async function findCategory(params: Props["params"]) {
  const { slug } = await params;
  return getCategories().find(name => categorySlug(name) === slug) ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = await findCategory(params);
  const title = `${name} — ${site.brand.fullName}`;
  const description = `Wpisy z kategorii „${name}”.`;
  const url = blogCategoryHref(name);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "website", title, description, url, images: ["/images/blog-study.webp"] },
    twitter: { card: "summary_large_image", title, description, images: ["/images/blog-study.webp"] },
  };
}

export default async function BlogCategory({ params }: Props) {
  return <BlogArchive category={await findCategory(params)} />;
}

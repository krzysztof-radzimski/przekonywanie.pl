import type { Metadata } from "next";
import BlogArchive from "@/components/BlogArchive";
import { site } from "@/content/site";

const title = `Blog - ${site.blog.name} — ${site.brand.fullName}`;
const description = "Artykuły Krzysztofa Radzimskiego o Piśmie Świętym i wierze chrześcijańskiej.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: site.blogUrl },
  openGraph: { type: "website", title, description, url: site.blogUrl, images: ["/images/blog-study.webp"] },
  twitter: { card: "summary_large_image", title, description, images: ["/images/blog-study.webp"] },
};

export default function BlogIndex() {
  return <BlogArchive />;
}

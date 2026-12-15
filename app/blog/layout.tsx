import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/content/site";
import Footer from "@/components/Footer";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">Przejdź do treści</a>
      <header className="subhead">
        <div className="container subhead__bar">
          <Link className="subhead__brand" href="/">
            <img src="/logo.svg" alt="" width={36} height={36} />
            <span>{site.brand.name}</span>
          </Link>
          <Link className="link" href={site.blogUrl}>Blog</Link>
        </div>
      </header>
      <main id="main" className="section section--light blog-page" tabIndex={-1}>
        <div className="container">{children}</div>
      </main>
      <Footer />
    </>
  );
}

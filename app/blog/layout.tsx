import type { ReactNode } from "react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./blog.css";

export default function BlogLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a href="#main" className="skip-link">Przejdź do treści</a>
      <Nav blog />
      <main id="main" className="blog-page" tabIndex={-1}>{children}</main>
      <Footer />
    </>
  );
}

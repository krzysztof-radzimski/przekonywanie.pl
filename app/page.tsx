import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Playlists from "@/components/Playlists";
import ReadingPlan from "@/components/ReadingPlan";
import Blog from "@/components/Blog";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Przejdź do treści
      </a>
      <Nav />
      <Hero />
      <main id="main" tabIndex={-1}>
        <About />
        <Playlists />
        <ReadingPlan />
        <Blog />
      </main>
      <Footer />
    </>
  );
}

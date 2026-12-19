import Nav from "@/components/Nav";
import Channel from "@/components/Channel";
import About from "@/components/About";
import ReadingPlan from "@/components/ReadingPlan";
import Blog from "@/components/Blog";
import Footer from "@/components/Footer";
import "./home.css";

export default function Home() {
  return (
    <>
      <a href="#main" className="skip-link">
        Przejdź do treści
      </a>
      <Nav />
      <main id="main" className="home" tabIndex={-1}>
        <Channel>
          <ReadingPlan />
          <Blog />
          <About />
        </Channel>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import { hero, site } from "./content";

export default function Hero() {
  return (
    <section id="home" className="lp-section lp-hero">
      <div className="lp-container">
        <p className="lp-tagline">{site.tagline}</p>
        <h1 className="lp-title">{hero.title}</h1>
        <p className="lp-text">{hero.text}</p>
        <div className="lp-actions">
          <Link href="/login" className="lp-btn lp-btn-solid">
            Login to portal
          </Link>
          <a href="#how-it-works" className="lp-btn lp-btn-outline">
            How it works
          </a>
        </div>
      </div>
    </section>
  );
}
import { about } from "./content";

export default function About() {
  return (
    <section id="about" className="lp-section lp-white">
      <div className="lp-container">
        <div className="lp-about-card">
          <h2>{about.title}</h2>
          <p className="lp-text">{about.text}</p>
        </div>
      </div>
    </section>
  );
}
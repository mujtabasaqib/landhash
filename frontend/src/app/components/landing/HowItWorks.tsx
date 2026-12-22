import { howItWorks } from "./content";

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="lp-section lp-gray">
      <div className="lp-container">
        <h2>{howItWorks.title}</h2>
        <ol className="lp-steps">
          {howItWorks.steps.map((step) => (
            <li key={step.title} className="lp-step">
              <h3>{step.title}</h3>
              <p className="lp-text">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
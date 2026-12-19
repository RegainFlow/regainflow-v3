import { ENGAGEMENT_PATH } from "@/lib/content/stages";

export default function EngagementPath() {
  return (
    <section id="engagement" className="rf-engage flow-wrap flow-segment">
      <h2 className="flow-title">What you buy<span>.</span></h2>
      <ol>{ENGAGEMENT_PATH.map(step => (
        <li key={step.step}>
          <h3>{step.name}</h3>
          <p>{step.detail}</p>
          <p>{step.output}</p>
        </li>
      ))}</ol>
    </section>
  );
}

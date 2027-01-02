import { ROLLOUTS } from "@/lib/content/rollouts";

export default function Rollouts() {
  return (
    <dl className="rollout-sheet">
      {ROLLOUTS.map(({ system, full, question, work }) => (
        <div key={system}>
          <dt>{system}<small>{full}</small></dt>
          <dd className="rollout-question">{question}</dd>
          <dd>{work}</dd>
        </div>
      ))}
    </dl>
  );
}

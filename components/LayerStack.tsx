import { useId } from "react";
import { LAYERS } from "@/lib/content/layers";

// Section cut through a single shaft. Each ring seats on the same axis.
export default function LayerStack({ active }: { active: string | null }) {
  const id = useId();
  return (
    <svg className="rf-lathe" viewBox="0 0 550 430" aria-hidden="true">
      <defs>
        <linearGradient id={id}>
          <stop stopColor="#0c1a32"/><stop offset=".23" stopColor="#6792ce"/>
          <stop offset=".34" stopColor="#d3eaff"/><stop offset=".6" stopColor="#29487e"/>
          <stop offset=".88" stopColor="#0c1c3c"/><stop offset="1" stopColor="#447fff"/>
        </linearGradient>
      </defs>
      <path d="M250 8V414" stroke="#7398e6" strokeDasharray="2 6"/>
      {LAYERS.map((layer,i) => (
        <g key={layer.index} transform={`translate(250 ${78 + i * 87})`} data-lit={active === layer.index}>
          <g className="rf-machine-ring">
            <path fill={active === layer.index ? "#3566ff" : `url(#${id})`}
              d="M-168 0v22a168 52 0 0 0 336 0V0Z"/>
            <ellipse rx="168" ry="52" fill="#0d1a38" stroke="#87b7ff" />
            <ellipse rx="138" ry="43" fill="none" stroke="#588cff" strokeWidth="4" strokeDasharray="1 5"/>
            <ellipse rx="92" ry="30" fill="#030a1e" stroke={`url(#${id})`} strokeWidth="7" />
            <path d="M109 0h122" stroke="#95c4ff"/><circle cx="109" r="3" fill="white" />
            <text x="245" y="6" fill="#cee2ff" fontSize="21">{layer.index}</text>
          </g>
        </g>
      )).reverse()}
    </svg>
  );
}

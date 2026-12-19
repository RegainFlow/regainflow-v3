import { useId } from "react";

// Front face of app/icon.png in the same 120 × 100 units as lib/ascii/monogram.
// The bowl, diagonal leg and two sloping cuts belong to one continuous RF.
export default function Wordmark() {
  const mark = useId();
  return (
    <span className="flow-wordmark">
      <svg viewBox="0 0 125 107" width="40" height="34" aria-hidden="true">
        <defs>
          <path id={mark} fillRule="evenodd" d="
            M0 0H44.37A30 30 0 0 1 64.35 14.4H119.8L110.8 31.7H68.31
            A30 30 0 0 1 47.7 57.92L65.2 79.8V63.5L73.5 47.2H105.86
            L96.6 65H83.7V100H57.45L18.5 51.3V87.2H0Z
            M18.5 18V40.8H38.4A11.4 11.4 0 1 0 38.4 18Z" />
        </defs>
        <g fill="#205aff">
          {[1, 2, 3, 4, 5, 6].map(y => <use key={y} href={`#${mark}`} x={y * .8} y={y} />)}
        </g>
        <use href={`#${mark}`} fill="currentColor" />
      </svg>
      RegainFlow
    </span>
  );
}

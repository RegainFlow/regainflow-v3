import { useId } from "react";

export type StageModelId = "discover" | "build" | "implement" | "scale" | "work";

const titles: Record<StageModelId, string> = {
  discover: "Locate the part in its assembly",
  build: "Pair a reading with its source row",
  implement: "Route a revision mismatch to engineering",
  scale: "Compare the new result with a checked case",
  work: "A shared test between operations and engineering",
};

const polar = (r: number, angle: number) =>
  [Math.round(100 * r * Math.cos(angle)) / 100, Math.round(100 * r * Math.sin(angle)) / 100] as const;

// The same datum, blade and bore geometry carry across the inspection sequence.
function Dial({ radius, count }: { radius: number; count: number }) {
  return (
    <g fill="none" stroke="#89adff" strokeOpacity=".57">
      {Array.from({ length: count }, (_, i) => {
        const theta = i * 2 * Math.PI / count;
        return <line key={i} x1={polar(radius, theta)[0]} y1={polar(radius, theta)[1]}
          x2={polar(radius + (i % 5 ? 4 : 12), theta)[0]} y2={polar(radius + (i % 5 ? 4 : 12), theta)[1]} />;
      })}
    </g>
  );
}

function Rotor({ metal, blue, bore }: { metal: string; blue: string; bore: string }) {
  return (
    <g>
      <Dial radius={170} count={160} />
      <circle r="160" fill="#030818" stroke={metal} strokeWidth="6" />
      <circle r="153" fill="none" stroke="#526c97" />
      {Array.from({ length: 32 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 11.25})`}>
          <path d="M-6 -46 Q-37 -83 -27 -146 Q-11 -151 1 -149 Q-17 -91 5 -46Z"
            fill={i === 0 ? blue : metal} stroke={i === 0 ? "#9acaff" : "#1a2e4e"} strokeWidth=".7" />
          <path d="M-3 -50Q-30 -94 -22 -145" stroke="#d6ecff" strokeOpacity=".35" fill="none" />
        </g>
      ))}
      <circle r="56" fill="#0b1526" stroke={metal} strokeWidth="4" />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} r="2" cy="-49" transform={`rotate(${i * 360 / 22})`} fill="#93a5c8" />)}
      <circle r="42" fill={bore} />
      <circle r="12" fill="#0a1528" stroke={metal} strokeWidth="3" />
    </g>
  );
}

function Drawing({ model, metal, blue, bore }: { model: StageModelId; metal: string; blue: string; bore: string }) {
  switch (model) {
    case "discover":
      return <>
        <g transform="translate(223 224) rotate(53)">
          <g className="rf-blades"><Rotor metal={metal} blue={blue} bore={bore} /></g>
        </g>
        <g transform="translate(301 139)">
          <circle r="21" fill="#306dff30" stroke="#e8f4ff" />
          <circle r="5" fill="white" />
          <path d="M18 -14L76 -72H245" className="rf-route" />
          <path d="M18 -14L76 -72H245" className="rf-pulse" />
        </g>
        <text x="391" y="53">RF-621</text>
        <text x="391" y="91" className="rf-annotation">ROTOR HUB</text>
        <path d="M382 224h150m-32 -12v24" className="rf-hair" />
        <path d="M291 360l37 38h151" className="rf-hair" />
        <text x="352" y="385" className="rf-annotation">INSPECTION</text>
      </>;
    case "build":
      return <>
        {[2, 1, 0].map(i => <g key={i} transform={`translate(${52 + 17*i} ${95 - 18*i})`}>
          <rect width="276" height="292" rx="5" fill="#081326" stroke={metal} strokeWidth="1.5"/>
          <path d="M23 29H75M23 44H151M23 87H252M23 124H252M23 161H252M23 198H252M23 235H252M23 267H252M137 87V267"
            fill="none" stroke="#6484b2" strokeOpacity=".56" />
        </g>)}
        <text x="230" y="139" className="rf-annotation">R-214</text>
        <g className="rf-record-row">
          <rect x="37" y="218" width="305" height="40" rx="4" fill={blue} stroke="#a9ceff" />
          <text x="73" y="245">RF-621</text><text x="208" y="245">REV C</text>
        </g>
        <path d="M343 238H387L421 204" className="rf-route" />
        <path d="M343 238H387L421 204" className="rf-pulse" />
        <g transform="translate(464 160) scale(.45)"><Rotor metal={metal} blue={blue} bore={bore} /></g>
        <text x="464" y="278" textAnchor="middle" className="rf-annotation">ROW 04</text>
      </>;
    case "implement":
      return <>
        {[0, 1].map(i => <g key={i} transform={`translate(38 ${76 + i*193})`}>
          <path d="M0 0H118L142 24V93H0Z" fill="#0c1b34" stroke={metal} />
          <path d="M118 0V24H142M18 70H119" className="rf-hair" />
          <text x="18" y="49">REV {i ? "D" : "C"}</text>
        </g>)}
        {["M180 122H216L280 186", "M180 316H216L280 252", "M334 219H403"].map(d =>
          <g key={d}><path d={d} className="rf-route"/><path d={d} className="rf-pulse"/></g>)}
        <g transform="translate(292 219)">
          <Dial radius={55} count={60} />
          <circle r="43" fill={blue} stroke="#99d9ff" />
          <path d="M-15 -6H15 M-15 6H15 M9 -19L-10 19" stroke="white" strokeWidth="3"/>
        </g>
        <rect x="403" y="183" width="145" height="72" rx="36" fill="#10265a" stroke="#80aaff"/>
        <text x="476" y="226" textAnchor="middle">REVIEW</text>
        <text x="292" y="321" className="rf-annotation" textAnchor="middle">CONFLICT</text>
      </>;
    case "work":
    case "scale":
      return <>
        {[0,1].map(i => <g key={i} transform={`translate(${185+209*i} 218)`}>
          <Dial count={100} radius={141}/>
          {[0,1,2,3,4,5,6].map(j => <ellipse key={j} rx={130-j*6} ry={130-j*1.5}
            transform={`rotate(${i ? j*7 : -j*7})`} stroke={i ? blue : metal} strokeWidth={j===0 ? 5 : 1.3}
            fill="none" opacity={1-j*.095} />)}
        </g>)}
        <path d="M62 218H164L179 201L192 235L205 218H251M329 218H374L389 201L403 235L415 218H517" className="rf-route" />
        <circle cx="290" cy="218" r="39" fill={blue} stroke="#b9d4ff" />
        <path d="M274 218l11 12l21 -25" fill="none" stroke="white" strokeWidth="4" className="rf-trace" pathLength="1" />
        <text x="161" y="412" textAnchor="middle" className="rf-annotation">{model === "work" ? "OPERATIONS" : "KNOWN CASE"}</text>
        <text x="419" y="412" textAnchor="middle" className="rf-annotation">{model === "work" ? "ENGINEERING" : "REPEAT TEST"}</text>
      </>;
  }
}

export default function StageModel({
  model, className, "data-active": active, "data-play": play,
}: {
  model: StageModelId; className?: string; "data-active"?: boolean; "data-play"?: boolean;
}) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  return (
    <figure className={`rf-drawing ${className ?? ""}`} data-active={active} data-play={play}>
      <svg viewBox="0 0 580 450" role="img" aria-label={titles[model]}>
        <defs>
          <linearGradient id={id+"-steel"} x1="0" x2="1" y1=".2" y2=".4">
            <stop stopColor="#091529"/><stop offset=".34" stopColor="#3b5680"/>
            <stop offset=".78" stopColor="#afc9ed"/><stop offset="1" stopColor="#e6f1ff"/>
          </linearGradient>
          <linearGradient id={id+"-blue"} x1="0" x2=".9" y1="1" y2="0">
            <stop stopColor="#0b32ab"/><stop offset=".6" stopColor="#285bff"/><stop offset="1" stopColor="#68caff"/>
          </linearGradient>
          <radialGradient id={id+"-hub"} cx=".27" cy=".2" r=".84">
            <stop stopColor="#b8d8ff"/><stop offset=".56" stopColor="#44638b"/><stop offset="1" stopColor="#0b1930"/>
          </radialGradient>
        </defs>
        <Drawing model={model} metal={paint("steel")} blue={paint("blue")} bore={paint("hub")} />
      </svg>
    </figure>
  );
}

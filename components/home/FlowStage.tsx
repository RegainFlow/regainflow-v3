import Image from "next/image";

import AsciiField from "@/components/brand/AsciiField";

export default function FlowStage() {
  return (
    <div className="flow-scene" aria-hidden="true">
      <AsciiField className="rf-ascii-field flow-wave" animate={false} />
      <div className="flow-art">
        <Image
          src="/flow/glass.webp"
          alt=""
          width={1254}
          height={1254}
          preload
          unoptimized
          draggable={false}
        />
      </div>
    </div>
  );
}

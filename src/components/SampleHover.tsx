"use client";

import { useState } from "react";
import { isOfficialSampleEmbed } from "@/lib/sample";

export function SampleHover({
  src,
  title,
}: {
  src: string | null;
  title: string;
}) {
  const [active, setActive] = useState(false);

  if (!src) return null;

  return (
    <div
      className="sampleHover"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
    >
      {active && isOfficialSampleEmbed(src) ? (
        <iframe
          src={src}
          title={`${title} プレビュー`}
          allow="autoplay; encrypted-media; picture-in-picture"
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <span>▶ SAMPLE</span>
      )}
    </div>
  );
}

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
    <button
      type="button"
      className={`sampleHover${active ? " isActive" : ""}`}
      aria-label={`${title} のサンプルを再生`}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        setActive((value) => !value);
      }}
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
        <span>タップで再生</span>
      )}
    </button>
  );
}

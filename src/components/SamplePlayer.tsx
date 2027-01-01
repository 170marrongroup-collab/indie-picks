import { isOfficialSampleEmbed } from "@/lib/sample";

export function SamplePlayer({
  src,
  title,
}: {
  src: string | null;
  title: string;
}) {
  if (!src) return null;

  if (!isOfficialSampleEmbed(src)) {
    return (
      <div className="samplePlaceholder">
        <span>SAMPLE</span>
        <p>公式プレイヤーの見本</p>
      </div>
    );
  }

  return (
    <div className="samplePlayer">
      <iframe
        src={src}
        title={`${title} 公式サンプル`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}

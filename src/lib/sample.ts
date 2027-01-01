export function isOfficialSampleEmbed(url: string | null | undefined) {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname.endsWith("dmm.co.jp") ||
        parsed.hostname.endsWith("dmm.com") ||
        parsed.hostname.endsWith("fanza.com") ||
        parsed.hostname.includes("fc2.com"))
    );
  } catch {
    return false;
  }
}

export function formatDuration(minutes: number | null | undefined) {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `${minutes}分`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}時間${rest}分` : `${hours}時間`;
}

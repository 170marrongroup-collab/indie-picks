import Image from "next/image";

export function SensitiveThumb({
  src,
  alt,
  sizes,
  className,
  priority = false,
}: {
  src: string | null;
  alt: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (!src) {
    return <div className="thumbFallback">H-IT</div>;
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className={className}
      priority={priority}
    />
  );
}

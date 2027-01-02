import Image from "next/image";
import { site } from "@/content/site";

/** Logo of the TITA parent brand. Set its height with `className`; the width follows. */
export function Wordmark({ className = "h-8" }: { className?: string }) {
  return (
    <Image
      src="/brand/logo-tita.svg"
      alt={site.shortName}
      width={985}
      height={349}
      unoptimized
      loading="eager"
      className={`w-auto ${className}`}
    />
  );
}

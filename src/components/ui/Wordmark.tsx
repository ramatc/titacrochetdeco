import Image from "next/image";
import { site } from "@/content/site";

/** TITA logo. */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/brand/logo-tita.svg"
      alt={site.shortName}
      width={985}
      height={349}
      unoptimized
      loading="eager"
      className={`h-7 w-auto ${className}`}
    />
  );
}

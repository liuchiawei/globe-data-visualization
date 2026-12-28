import Image from "next/image";
import { iso3ToIso2 } from "@/lib/jica/iso";

const SIZES = {
  sm: { width: 20, height: 15, className: "h-[15px] w-5" },
  md: { width: 28, height: 21, className: "h-[21px] w-7" },
} as const;

export function CountryFlag({
  iso3,
  size = "sm",
}: {
  iso3: string;
  size?: keyof typeof SIZES;
}) {
  const iso2 = iso3ToIso2(iso3);
  if (!iso2) return null;

  const { width, height, className } = SIZES[size];

  return (
    <Image
      src={`/flags/${iso2.toLowerCase()}.svg`}
      alt=""
      width={width}
      height={height}
      aria-hidden
      className={`${className} shrink-0 border border-border object-contain`}
    />
  );
}

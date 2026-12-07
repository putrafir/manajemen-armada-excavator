import * as React from "react";
import { cn } from "@/lib/utils";

export function BrandLogo({
  className,
  alt = "TerraCortex",
}: {
  className?: string;
  alt?: string;
}) {
  return (
    <img
      src="/terracortex-logo.png"
      alt={alt}
      width={189}
      height={120}
      className={cn(
        "h-5 w-auto shrink-0 object-contain select-none dark:invert",
        className
      )}
    />
  );
}

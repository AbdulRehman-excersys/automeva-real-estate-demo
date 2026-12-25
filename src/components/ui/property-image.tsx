"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

export function PropertyImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <span className={cn("bg-sunken relative block overflow-hidden", className)}>
      {failed ? (
        <span
          role="img"
          aria-label={alt}
          className="text-muted absolute inset-0 grid place-items-center"
        >
          <ImageOff className="size-5" />
        </span>
      ) : (
        // Local, pre-sized stock photos need no optimisation pipeline.
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(min-width: 1024px) 33vw, 100vw"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </span>
  );
}

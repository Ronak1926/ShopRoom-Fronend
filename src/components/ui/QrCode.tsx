"use client";

import { useMemo } from "react";
import { encode } from "uqr";
import { qrPathData } from "@/features/poster/qrPath";

/** Modules of white around the code. Scanners need it to find the edges; 4 is what the QR standard asks for. */
const QUIET_ZONE = 4;

interface QrCodeProps {
  /** What a phone opens when it scans the code. */
  value: string;
  /** Read out for screen readers, e.g. "QR code for joining Fresh Pantry". */
  label: string;
  className?: string;
}

/**
 * A QR code drawn as an SVG, so it prints sharply at any size. It is always black on white whatever the
 * page's theme (a scanner needs the contrast), and medium error correction survives a creased or smudged print.
 * It is generated data, not an icon, so it is the one place an <svg> is written by hand.
 */
export default function QrCode({ value, label, className }: QrCodeProps) {
  const { size, data } = useMemo(() => encode(value, { ecc: "M", border: 0 }), [value]);
  const total = size + QUIET_ZONE * 2;

  return (
    <svg viewBox={`${-QUIET_ZONE} ${-QUIET_ZONE} ${total} ${total}`} role="img" aria-label={label} shapeRendering="crispEdges" className={className}>
      <rect x={-QUIET_ZONE} y={-QUIET_ZONE} width={total} height={total} className="fill-white" />
      <path d={qrPathData(data)} className="fill-black" />
    </svg>
  );
}

/**
 * features/poster/qrPath.ts — A QR code's modules as one SVG path, so it can be drawn without injecting markup.
 * Each horizontal run of dark modules becomes a single rectangle, which keeps the path short and the edges sharp.
 */
export function qrPathData(modules: readonly (readonly boolean[])[]): string {
  const parts: string[] = [];
  modules.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      if (!row[x]) {
        x += 1;
        continue;
      }
      let end = x;
      while (end < row.length && row[end]) end += 1;
      parts.push(`M${x} ${y}h${end - x}v1h-${end - x}z`);
      x = end;
    }
  });
  return parts.join("");
}

import { ImageResponse } from "next/og";

/**
 * Draws the app icon (the sidebar's chef hat on the brand orange) as a PNG, so we don't have to
 * keep exported image files in sync with the brand. Used by app/apple-icon.tsx and the
 * app/icons/[file] route.
 *
 * Two shapes, because different platforms crop icons differently:
 * - "any": rounded square with some breathing room. Shown as-is (desktop install, Android
 *   launchers that don't crop).
 * - "maskable": full-bleed square, artwork kept inside the central safe zone (a circle 80% of the
 *   width). Android crops these into its own shape (circle, squircle...), so nothing important may
 *   sit near the edges. iOS home-screen icons follow the same rule: iOS rounds the corners itself.
 */
export type IconShape = "any" | "maskable";

// Brand colours, from --primary in globals.css. ImageResponse can't read CSS variables.
const BRAND = "#c2410c";
const WHITE = "#ffffff";

// lucide's "chef-hat" (the same icon as the sidebar), as raw SVG paths on a 24x24 grid.
const CHEF_HAT_PATHS = [
  "M10 11v5",
  "M14 11v5",
  "M6 12.65c0-.457-.316-.844-.727-1.041A4 4 0 017.52 4.034a1.53 1.53 0 001.367-.547 4 4 0 016.225 0 1.53 1.53 0 001.367.547 4 4 0 012.248 7.575c-.411.197-.727.584-.727 1.04V19a2 2 0 01-2 2H8a2 2 0 01-2-2z",
  "M6 16h12",
];

export function renderAppIcon(size: number, shape: IconShape): ImageResponse {
  // Maskable: the glyph stays well inside the 80% safe circle. "any": a bit bigger, on a tile.
  const glyph = Math.round(size * (shape === "maskable" ? 0.5 : 0.56));

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND,
        borderRadius: shape === "any" ? size * 0.22 : 0,
      }}
    >
      <svg
        width={glyph}
        height={glyph}
        viewBox="0 0 24 24"
        fill="none"
        stroke={WHITE}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {CHEF_HAT_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </div>,
    { width: size, height: size },
  );
}

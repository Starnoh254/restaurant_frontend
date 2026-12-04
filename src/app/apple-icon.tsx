import { renderAppIcon } from "@/lib/pwa/app-icon";

/**
 * iOS home-screen icon. iOS ignores the manifest's icons and uses
 * <link rel="apple-touch-icon"> instead, which Next.js adds automatically for this file.
 * Full-bleed ("maskable" shape) because iOS rounds the corners itself.
 */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return renderAppIcon(size.width, "maskable");
}

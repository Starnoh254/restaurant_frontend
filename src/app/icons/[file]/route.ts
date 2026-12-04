import { notFound } from "next/navigation";
import { renderAppIcon, type IconShape } from "@/lib/pwa/app-icon";

/**
 * PNG icons referenced by the web app manifest (app/manifest.ts), served at stable URLs such as
 * /icons/icon-192.png. All three are rendered once at build time (generateStaticParams +
 * dynamicParams = false), so at runtime they're plain static files.
 *
 * 192 and 512 are the two sizes Chrome requires before it offers "Install app".
 */
const ICONS: Record<string, { size: number; shape: IconShape }> = {
  "icon-192.png": { size: 192, shape: "any" },
  "icon-512.png": { size: 512, shape: "any" },
  "maskable-512.png": { size: 512, shape: "maskable" },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(ICONS).map((file) => ({ file }));
}

export async function GET(_request: Request, { params }: RouteContext<"/icons/[file]">) {
  const icon = ICONS[(await params).file];
  if (!icon) notFound();
  return renderAppIcon(icon.size, icon.shape);
}

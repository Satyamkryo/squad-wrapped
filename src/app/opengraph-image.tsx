import { homeOgImage } from "@/lib/homeOg";

export const alt = "Squad Wrapped: your squad's 2026 on GitHub, wrapped";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return homeOgImage();
}

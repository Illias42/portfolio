import { ImageResponse } from "next/og";

import { staticPalette } from "@/shared/config";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: staticPalette.paper,
        backgroundColor: staticPalette.ink,
        fontSize: 76,
        fontWeight: 700,
        letterSpacing: -5,
      }}
    >
      IK.
    </div>,
    size,
  );
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CoSpace: Abuja Flatmate Matching",
    short_name: "CoSpace",
    description: "Compatibility-Driven Flatmate Matching System for Cost-Shared Housing in Abuja, Nigeria",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F8FAFC",
    theme_color: "#059669",
    icons: [
      {
        src: "/images/cospace-icon-logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/images/cospace-icon-logo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

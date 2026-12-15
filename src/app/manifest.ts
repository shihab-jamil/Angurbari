import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AngurBari — আঙ্গুরবাড়ি",
    short_name: "AngurBari",
    description:
      "Fresh chemical-free Bangladeshi grapes, grafted grape saplings, and rooftop vineyard grow kits delivered across Bangladesh.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF8F5",
    theme_color: "#4A1D6A",
    lang: "bn-BD",
    categories: ["shopping", "food", "lifestyle"],
    icons: [
      {
        src: "/images/green-grapes.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

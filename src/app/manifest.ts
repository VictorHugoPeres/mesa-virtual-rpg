import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "D20 — Mesa Digital de RPG",
    short_name: "D20",
    description:
      "Plataforma modular e minimalista de RPG local-first para mesas presenciais híbridas.",
    start_url: "/jogador",
    display: "standalone",
    background_color: "#0B0C0E",
    theme_color: "#E11D48",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

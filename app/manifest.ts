import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bank Sampah Unit SBS Rinjani",
    short_name: "SBS Rinjani",
    description:
      "Layanan Bank Sampah Unit SBS Rinjani untuk warga RT 01–13: setoran sampah terpilah, pencatatan transparan, dan pantau saldo kapan saja.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    theme_color: "#174D2B",
    background_color: "#174D2B",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}

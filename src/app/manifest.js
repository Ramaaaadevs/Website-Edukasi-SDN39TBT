export default function manifest() {
  return {
    name: "60KUIZ — Web Edukasi Interaktif SD",
    short_name: "60KUIZ",
    description: "Platform belajar dan kuis interaktif SD Kelas 5 & 6 untuk Smartboard / IFP, laptop, dan HP.",
    start_url: "/",
    display: "standalone",
    background_color: "#eff6ff",
    theme_color: "#2563eb",
    lang: "id",
    icons: [
      {
        src: "/images/IconLogo.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}

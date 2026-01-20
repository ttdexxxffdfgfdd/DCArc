export default function manifest() {
  return {
    name: process.env.NEXT_PUBLIC_APPNAMEAPP,
    short_name: process.env.NEXT_PUBLIC_APPNAMEAPP,
    description: process.env.NEXT_PUBLIC_APPDES,
    start_url: `/${process.env.NEXT_PUBLIC_APPNAME}`,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ff007a",
    icons: [
      {
        src: `/${process.env.NEXT_PUBLIC_APPIMG}`,
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: `/${process.env.NEXT_PUBLIC_APPIMG}`,
        sizes: "512x512",
        type: "image/png",
      }
    ]
  };
}

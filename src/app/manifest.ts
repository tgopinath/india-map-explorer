import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Map Explorer — India & World 360",
    short_name: "Map Explorer",
    description: "Explore India's states and districts and the whole world: maps, landmarks, cultures and games for kids.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f3ea",
    theme_color: "#356ae6",
    icons: [{ src: "/globe.svg", sizes: "any", type: "image/svg+xml" }],
    // Long-press the installed app's icon (Android, Windows, macOS Chrome/Edge) to jump straight in.
    shortcuts: [
      { name: "Place of the Day", short_name: "Today", description: "A new Indian state or Union Territory every day", url: "/today?source=shortcut", icons: [{ src: "/globe.svg", sizes: "any", type: "image/svg+xml" }] },
      { name: "Story Books", short_name: "Stories", description: "Picture stories about India, read aloud", url: "/books?source=shortcut", icons: [{ src: "/globe.svg", sizes: "any", type: "image/svg+xml" }] },
    ],
  };
}

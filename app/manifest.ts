import type { MetadataRoute } from "next"

/**
 * PWA manifest for the Liinkea Staff portal.
 *
 * scope and start_url are both "/staff" so the browser only offers an
 * "Add to Home Screen" install prompt when the user is inside /staff.
 * Public site visitors browsing "/" will not see a staff app install prompt.
 *
 * The public website SEO/metadata (title "Liinkea Hair") lives in
 * app/layout.tsx and is not affected by this file.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Liinkea Staff",
    short_name: "Liinkea",
    description: "Staff portal for Liinkea Hair stylists",
    start_url: "/staff",
    scope: "/staff",
    display: "standalone",
    orientation: "portrait",
    background_color: "#1c1c1c",
    theme_color: "#1c1c1c",
    icons: [
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  }
}

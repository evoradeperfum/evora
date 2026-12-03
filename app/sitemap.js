/* Sitemap — the site is a single-page SPA; product views are JS sections,
   not routes, so only the homepage URL is listed. */
export default function sitemap() {
  return [
    {
      url: "https://evora-two.vercel.app/",
      lastModified: new Date(),
    },
  ];
}

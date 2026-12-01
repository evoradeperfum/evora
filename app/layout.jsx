import "./globals.css";

export const metadata = {
  title: "Evora \u2014 Elegance Lingers | Luxury Perfumes",
  description:
    "Evora \u2014 luxury perfume impressions in Pakistan. Baccarat Rouge, Aventus, Lost Cherry, Cool Water and more. Elegance lingers.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta name="color-scheme" content="dark" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Marcellus&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Jost:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
        <link rel="icon" href="data:," />
      </head>
      <body>{children}</body>
    </html>
  );
}

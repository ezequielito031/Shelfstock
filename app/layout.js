import "./globals.css";

export const metadata = {
  title: "ShelfStock",
  description: "The ordering manager records what's low the moment he hears it and sees everything missing in one list, in aisle order.",
  manifest: "/manifest.json",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1f6f43",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

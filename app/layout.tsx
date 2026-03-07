import type { Metadata } from "next";
import "./globals.css";
import ClientLayoutWrapper from "./components/ClientLayoutWrapper";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://vehix.queenrentacarcebu.com'),
  title: "Vehix",
  description: "Car rental booking and fleet management system for Queen Rent A Car Cebu. Book your perfect vehicle today.",
  keywords: ["car rental", "cebu", "vehicle booking", "fleet management", "rent a car"],
  authors: [{ name: "Queen Rent A Car Cebu" }],
  icons: {
    icon: '/icons/Vehix_Logo.png',
    apple: '/icons/Vehix_Logo.png',
  },
  openGraph: {
    title: "Vehix - Car Rental & Fleet Management",
    description: "Car rental booking and fleet management system for Queen Rent A Car Cebu.",
    type: "website",
    images: [
      {
        url: '/icons/Vehix_Logo.png',
        width: 500,
        height: 500,
        alt: 'Vehix Logo',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className="font-sans antialiased bg-background text-foreground"
      >
        <ClientLayoutWrapper>
          {children}
        </ClientLayoutWrapper>
      </body>
    </html>
  );
}

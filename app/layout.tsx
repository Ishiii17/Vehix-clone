import type { Metadata } from "next";
import "./globals.css";
import ClientLayoutWrapper from "./components/ClientLayoutWrapper";

export const metadata: Metadata = {
  title: "Vehix",
  description: "Car rental booking and fleet management system for Queen Rent A Car Cebu. Book your perfect vehicle today.",
  keywords: ["car rental", "cebu", "vehicle booking", "fleet management", "rent a car"],
  authors: [{ name: "Queen Rent A Car Cebu" }],
  openGraph: {
    title: "Vehix",
    description: "Car rental booking and fleet management system for Queen Rent A Car Cebu.",
    type: "website",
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

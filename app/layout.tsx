import type { Metadata } from "next";
import "./globals.css";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata: Metadata = {
  title: "VEHIX - Car Rental Booking & Fleet Management",
  description: "Premium car rental booking and fleet management system for Queen Rent A Car Cebu. Book your perfect vehicle today.",
  keywords: ["car rental", "cebu", "vehicle booking", "fleet management", "rent a car"],
  authors: [{ name: "Queen Rent A Car Cebu" }],
  openGraph: {
    title: "VEHIX - Car Rental Booking & Fleet Management",
    description: "Premium car rental booking and fleet management system for Queen Rent A Car Cebu.",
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
        <div className="flex flex-col min-h-screen">
          <Navbar />
          <main className="flex-grow">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import { verifyDatabaseConnection } from "@/lib/db/verify"

// Verify MongoDB connection on server startup
verifyDatabaseConnection().catch(console.error)

export const metadata: Metadata = {
  title: "Palette Story",
  description: "Turn your colors into a story no one else could write.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}

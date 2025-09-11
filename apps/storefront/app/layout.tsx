
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Amo Mi Cocina",
  description: "Los mejores productos de cocina.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <Navbar /> {/* 2. Añade el Navbar aquí */}
        <main className="container px-4 py-8 mx-auto sm:px-6 lg:px-8">
          {children} {/* 3. El contenido de la página se renderizará aquí */}
        </main>
        {/* Footer */}
        <Footer />
      </body>
    </html>
  );
}
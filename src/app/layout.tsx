import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Datenburg – Schicht in der Verkehrszentrale",
  description:
    "Ein Lernspiel über Big Data im Verkehr: Wofür wird es eingesetzt, welche Daten werden gesammelt und welche Vor- und Nachteile gibt es?",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="de" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Awaaz AI — Your Personal Urdu Voice Assistant",
  description: "A private, Urdu-speaking personal AI assistant for your everyday tasks, notes and reminders."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

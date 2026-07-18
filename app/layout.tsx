import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Classroom of Doubt",
  description: "Teach three AI Classmates, diagnose their misconceptions, and prove the learning transfers.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

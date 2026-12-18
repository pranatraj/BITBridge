import type { Metadata } from "next";
import "./globals.css";
import { Provider } from "@/lib/store";
import { Shell } from "@/components/navbar";
export const metadata: Metadata = {
  title: "BITBridge | Campus opportunities",
  description: "One hub for every BIT campus.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Provider>
          <Shell>{children}</Shell>
        </Provider>
      </body>
    </html>
  );
}

import "@fontsource-variable/inter";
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
      <body className="bg-background text-foreground text-sm font-[Inter_Variable,sans-serif] [&_h1]:text-[clamp(24px,3vw,32px)] [&_h1]:tracking-[-0.045em] [&_h2]:text-[19px] [&_h2]:tracking-[-0.03em] [&_h3]:text-lg [&_h3]:tracking-[-0.025em] [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_strong]:font-semibold [&_small]:mt-[3px] [&_small]:block [&_small]:text-xs [&_small]:text-muted-foreground [&_p]:wrap-anywhere [&_button:not(:disabled)]:cursor-pointer [&_[role=menuitem]]:cursor-pointer [&_[role=option]]:cursor-pointer">
        <Provider>
          <Shell>{children}</Shell>
        </Provider>
      </body>
    </html>
  );
}

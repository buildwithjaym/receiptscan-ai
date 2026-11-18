
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "ReceiptScan AI | Smart Receipt Scanning & Expense Tracking",
    template: "%s | ReceiptScan AI",
  },

  description:
    "Turn receipts into organized financial records with ReceiptScan AI. Scan receipts, extract purchase details with AI, track expenses, manage budgets, and understand your spending.",

  applicationName: "ReceiptScan AI",

  authors: [{ name: "ReceiptScan AI" }],
  creator: "ReceiptScan AI",
  publisher: "ReceiptScan AI",

  keywords: [
    "ReceiptScan AI",
    "AI receipt scanner",
    "receipt scanning",
    "receipt OCR",
    "AI expense tracker",
    "expense management",
    "personal finance tracker",
    "budget management",
    "receipt organizer",
    "spending analysis",
    "financial insights",
  ],

  category: "finance",

  alternates: {
    canonical: "/",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: "ReceiptScan AI",
    title: "ReceiptScan AI | Smarter Receipt and Expense Management",
    description:
      "Capture receipts, organize expenses, monitor budgets, and gain better visibility into your spending with AI-powered receipt processing.",
  },

  twitter: {
    card: "summary",
    title: "ReceiptScan AI | Smart Receipt Scanning",
    description:
      "Scan receipts, organize expenses, and make smarter financial decisions with ReceiptScan AI.",
  },

  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#111111",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-PH" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}

        <Toaster
          position="top-center"
          theme="light"
          richColors
          closeButton
          expand={false}
          visibleToasts={4}
          duration={4000}
          toastOptions={{
            classNames: {
              toast:
                "font-sans rounded-xl border border-neutral-200 shadow-lg",
              title: "text-sm font-semibold",
              description: "text-xs",
              actionButton: "bg-neutral-950 text-white",
              cancelButton: "bg-neutral-100 text-neutral-700",
            },
          }}
        />
      </body>
    </html>
  );
}

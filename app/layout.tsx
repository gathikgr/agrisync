import type { Metadata } from "next";
import "@/styles/globals.css";
import { LanguageProvider } from "@/components/language/LanguageContext";
import QueryProvider from "@/components/QueryProvider";
import { Toaster } from "react-hot-toast";

export const metadata: Metadata = {
  title: "AgriSync – Smart Pre-Harvest Coordination",
  description:
    "Connecting farmers, buyers, transporters, and storage providers for seamless agricultural coordination.",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        {/* Razorpay SDK */}
        <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      </head>
      <body className="antialiased">
        <QueryProvider>
          <LanguageProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 4000,
                style: {
                  background: "#fff",
                  color: "#1a1a1a",
                  border: "1px solid #e4d5b0",
                  borderRadius: "12px",
                  fontFamily: "DM Sans, system-ui, sans-serif",
                  fontSize: "14px",
                },
                success: {
                  iconTheme: { primary: "#3a9038", secondary: "#fff" },
                },
                error: {
                  iconTheme: { primary: "#dc2626", secondary: "#fff" },
                },
              }}
            />
          </LanguageProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

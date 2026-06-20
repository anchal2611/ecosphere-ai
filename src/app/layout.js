// Main Root Layout for EcoSphere AI
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "../context/AppState";
import Navigation from "../components/Navigation";
import Confetti from "../components/Confetti";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "EcoSphere AI | Premium AI Sustainability Coach & Carbon Tracker",
  description: "Track your carbon footprint, explore climate simulations, scan utility bills, chat with an AI Coach, and join green leagues. Built with Material Design 3 and Glassmorphism.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full scroll-smooth">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-full flex flex-col antialiased`}>
        <AppStateProvider>
          <Navigation />
          <Confetti />
          <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 pb-16">
            {children}
          </main>
        </AppStateProvider>
      </body>
    </html>
  );
}

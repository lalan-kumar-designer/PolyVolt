import "./globals.css";
import SplashScreen from "../components/SplashScreen";
import PwaManager from "../components/PwaManager";
import BottomNav from "../components/BottomNav";

export const metadata = {
  title: "PolyVolt — Diploma Electrical Engineering Quiz & Online Exam",
  description:
    "Practice Semester 1 to 6 Electrical Engineering MCQs, take live polytechnic exams, and earn QR-verified digital certificates on PolyVolt.",
  keywords: [
    "PolyVolt",
    "Diploma Electrical Engineering Quiz",
    "Polytechnic Electrical MCQs",
    "SBTE Electrical Engineering Exam",
    "Electrical Engineering Semester 1 to 6 Quiz",
  ],
  manifest: "/manifest.json",
  icons: {
    icon: "/icons/icon-192.png",
    apple: "/icons/icon-192.png",
  },
};

export const viewport = {
  themeColor: "#0b121f",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <SplashScreen />
        <main className="app-container">{children}</main>
        <PwaManager />
        <BottomNav />
      </body>
    </html>
  );
}

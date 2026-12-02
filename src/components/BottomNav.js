"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Zap, ShieldAlert, Trophy } from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();

  // अगर स्टूडेंट लाइव एग्जाम के अंदर है, तो नीचे का मेन्यू छुपा देंगे (Security)
  if (pathname?.startsWith("/exam/start")) return null;

  const navItems = [
    { href: "/", label: "Home", icon: Home },
    { href: "/quiz", label: "Quiz", icon: Zap },
    { href: "/exam", label: "Exam", icon: ShieldAlert },
    { href: "/result", label: "Result", icon: Trophy },
  ];

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname?.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`nav-item ${isActive ? "active" : ""}`}
          >
            <div className="nav-icon-wrap">
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

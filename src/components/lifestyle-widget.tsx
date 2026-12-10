"use client";
import { useState } from "react";
import Link from "next/link";
import { MoreVertical, Gamepad2, Calendar, Heart, ShoppingBag, FileText, Wallet, List, Briefcase, TrendingUp, X } from "lucide-react";
const lifestyleLinks = [
  { href: "/lifestyle/scheduler", label: "Scheduler", Icon: Calendar },
  { href: "/lifestyle/shopping-list", label: "Shopping List", Icon: ShoppingBag },
  { href: "/lifestyle/notes", label: "Notes", Icon: FileText },
  { href: "/lifestyle/budgeting", label: "Budgeting", Icon: Wallet },
  { href: "/lifestyle/plans", label: "Plans", Icon: List },
  { href: "/lifestyle/business-progress", label: "Business Progress", Icon: Briefcase },
  { href: "/lifestyle/investment-appraisal", label: "Investment Appraisal", Icon: TrendingUp },
  { href: "/calendar", label: "Calendar", Icon: Calendar },
  { href: "/favourites", label: "Favourites", Icon: Heart },
];
const gamingLinks = [
  { href: "/gaming", label: "Gaming Hub", Icon: Gamepad2 },
  { href: "/gaming/leaderboard", label: "Leaderboard", Icon: TrendingUp },
  { href: "/gaming/rewards", label: "Rewards", Icon: Wallet },
];
export default function LifestyleWidget() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" aria-label="Open lifestyle and gaming tools" onClick={() => setOpen((v) => !v)} className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-purple-50">
        {open ? <X className="h-5 w-5" /> : <MoreVertical className="h-5 w-5" />}
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl bg-white p-3 shadow-xl ring-1 ring-black/5">
          <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-gray-500">Gaming</p>
          {gamingLinks.map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><Icon className="h-4 w-4 text-[#9333EA]" /> {label}</Link>
          ))}
          <p className="px-2 pb-2 pt-4 text-xs font-bold uppercase tracking-wide text-gray-500">Lifestyle Tools</p>
          {lifestyleLinks.map(({ href, label, Icon }) => (
            <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><Icon className="h-4 w-4 text-[#9333EA]" /> {label}</Link>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";
import { useState } from "react";
import Link from "next/link";
import { MoreVertical, User, Settings, HelpCircle, LogOut, Star } from "lucide-react";
export function MainNav() {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-full bg-purple-100 text-[#9333EA] hover:bg-purple-200">
        <MoreVertical className="h-5 w-5" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-12 z-50 w-56 rounded-2xl border bg-white p-2 shadow-xl">
            <Link href="/profile" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><User className="h-4 w-4 text-[#9333EA]" /> Profile</Link>
            <Link href="/notifications" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><Star className="h-4 w-4 text-[#9333EA]" /> Notifications</Link>
            <Link href="/settings" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><Settings className="h-4 w-4 text-[#9333EA]" /> Settings</Link>
            <Link href="/help" onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-purple-50"><HelpCircle className="h-4 w-4 text-[#9333EA]" /> Help</Link>
            <button onClick={() => setOpen(false)} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left hover:bg-purple-50"><LogOut className="h-4 w-4 text-[#9333EA]" /> Log out</button>
          </div>
        </>
      )}
    </div>
  );
}
export default MainNav;

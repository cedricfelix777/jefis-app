"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
export function NotificationBell() {
  return (
    <Link href="/notifications" aria-label="Notifications" className="relative grid h-10 w-10 place-items-center rounded-full bg-purple-100 text-[#9333EA] hover:bg-purple-200">
      <Bell className="h-5 w-5" />
      <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-[#9333EA] ring-2 ring-white" />
    </Link>
  );
}
export default NotificationBell;

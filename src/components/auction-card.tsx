'use client';

import Image from "next/image";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Gavel, Timer } from "lucide-react";
import type { Auction } from "@/lib/auction-data";
import { useState, useEffect } from "react";

function Countdown({ endTime }: { endTime: number }) {
  const [now, setNow] = useState<number | null>(null);
  
  useEffect(() => {
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  if (now === null) return <span>...</span>;

  const diff = endTime - now;

  if (diff <= 0) return <span className="text-destructive">Ended</span>;

  const hours = Math.floor(diff / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  return <span>{`${hours}h ${minutes}m left`}</span>;
}

export function AuctionCard({ auction }: { auction: Auction }) {
  return (
    <Link href={`/auctions/${auction.id}`} className="group">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-64 w-full">
            <Image
              src={auction.product_image}
              alt={auction.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <CardTitle className="text-lg font-headline mb-2 truncate group-hover:text-primary">
            {auction.title}
          </CardTitle>
          <div className="flex items-center text-sm text-muted-foreground gap-2">
            <Timer className="h-4 w-4" />
            <Countdown endTime={auction.timer_end} />
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-2 flex items-center justify-between gap-2 bg-muted/50">
            <div className="flex items-center gap-2">
                <Gavel className="h-5 w-5 text-primary"/>
                <span className="text-sm text-muted-foreground">Current Bid</span>
            </div>
            <p className="text-lg font-bold text-primary">
                {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: 'TZS' }).format(auction.current_bid)}
            </p>
        </CardFooter>
      </Card>
    </Link>
  );
}

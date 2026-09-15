'use client';

import Image from "next/image";
import { Link } from '@/navigation';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Ticket } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Event } from "@/lib/events-data";

interface EventCardProps {
  event: Event;
}

/**
 * @fileOverview Refined Event Card.
 * Optimized with prefetch suppression and fixed aspect ratios.
 */
export function EventCard({ event }: EventCardProps) {
  return (
    <Link 
      href={`/phones/${event.id}/`} 
      prefetch={false} 
      className="group"
    >
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative aspect-video w-full bg-muted">
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <CardTitle className="text-lg font-headline font-bold mb-2 truncate group-hover:text-primary">
            {event.title}
          </CardTitle>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center">
              <MapPin className="mr-2 h-4 w-4" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              <span>{event.time}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
            <Badge variant="outline" className="font-mono text-base bg-primary/5 border-primary/10 text-primary">
                <Ticket className="mr-2 h-4 w-4"/>
                {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: event.currency }).format(event.price)}
            </Badge>
        </CardFooter>
      </Card>
    </Link>
  );
}

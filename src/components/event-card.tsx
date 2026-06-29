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
 * Now links to the unified Detail Page node with prefetch deferral.
 */
export function EventCard({ event }: EventCardProps) {
  return (
    <Link 
      href={`/phones/${event.id}`} 
      prefetch={false} // Diagnostic: defer event detail nodes
      className="group"
    >
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-40 w-full">
            <Image
              src={event.imageUrl}
              alt={event.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
              data-ai-hint="event festival"
            />
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <CardTitle className="text-lg font-headline mb-2 truncate group-hover:text-primary">
            {event.title}
          </CardTitle>
          <div className="space-y-2 text-sm text-muted-foreground">
            <div className="flex items-center">
              <MapPin className="mr-2 h-4 w-4" />
              <span>{event.venue}</span>
            </div>
            <div className="flex items-center">
              <Calendar className="mr-2 h-4 w-4" />
              <span>{event.time}</span>
            </div>
          </div>
        </CardContent>
        <CardFooter className="p-4 pt-0">
            <Badge variant="outline" className="font-mono text-base">
                <Ticket className="mr-2 h-4 w-4 text-primary"/>
                {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: event.currency }).format(event.price)}
            </Badge>
        </CardFooter>
      </Card>
    </Link>
  );
}


import Image from "next/image";
import Link from "next/link";
import type { Phone } from "@/lib/data";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";

interface PhoneCardProps {
  phone: Phone;
}

export function PhoneCard({ phone }: PhoneCardProps) {
  return (
    <Link href={`/phones/${phone.id}`} className="group">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-64 w-full">
            <Image
              src={phone.imageUrl}
              alt={`${phone.brand} ${phone.model}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
              data-ai-hint={phone.imageHint}
            />
             <Badge className="absolute top-2 right-2" variant={phone.status === 'New' ? 'default' : 'secondary'}>
              {phone.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <CardTitle className="text-lg font-headline mb-2 truncate">
            {phone.brand} {phone.model}
          </CardTitle>
          <div className="flex items-center text-sm text-muted-foreground mb-2">
            <MapPin className="mr-1 h-4 w-4" />
            <span>{phone.seller.location}</span>
          </div>
          <p className="text-xl font-bold text-primary">
            {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: phone.currency }).format(phone.price)}
          </p>
        </CardContent>
        <CardFooter className="p-4 pt-0 flex-wrap gap-2">
          <Badge variant="outline">{phone.storage}</Badge>
          <Badge variant="outline">{phone.color}</Badge>
        </CardFooter>
      </Card>
    </Link>
  );
}

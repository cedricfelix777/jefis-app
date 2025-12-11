
import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/data";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, Laptop, MapPin, Smartphone, Star } from "lucide-react";
import { formatDistanceToNow } from 'date-fns';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {

  const getCategoryIcon = () => {
    switch (product.category) {
      case 'Laptop':
        return <Laptop className="mr-1 h-4 w-4" />;
      case 'Accessory':
        return <Star className="mr-1 h-4 w-4" />;
      case 'Phone':
      default:
        return <Smartphone className="mr-1 h-4 w-4" />;
    }
  }

  return (
    <Link href={`/phones/${product.id}`} className="group">
      <Card className="h-full flex flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
        <CardHeader className="p-0">
          <div className="relative h-64 w-full">
            <Image
              src={product.imageUrls[0]}
              alt={`${product.brand} ${product.model}`}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover transition-transform duration-300 ease-in-out group-hover:scale-105"
              data-ai-hint={product.imageHints[0]}
            />
             <Badge className="absolute top-2 right-2" variant={product.status === 'New' ? 'default' : 'secondary'}>
              {product.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="flex-grow p-4">
          <div className="flex justify-between items-center text-sm text-muted-foreground mb-2">
            <div className="flex items-center">
              {getCategoryIcon()}
              <span>{product.category}</span>
            </div>
            <time dateTime={product.postedAt}>{formatDistanceToNow(new Date(product.postedAt), { addSuffix: true })}</time>
          </div>
          <CardTitle className="text-lg font-headline mb-2 truncate">
            {product.brand} {product.model}
          </CardTitle>
          <div className="flex items-center text-sm text-muted-foreground mb-2">
            <MapPin className="mr-1 h-4 w-4" />
            <span>{product.seller.location}</span>
          </div>
           <div className="flex items-center text-sm text-muted-foreground">
              <Heart className="mr-1 h-4 w-4 text-destructive" />
              <span>{product.likes} likes</span>
            </div>
        </CardContent>
        <CardFooter className="p-4 pt-2 flex-col items-start gap-2">
          <p className="text-xl font-bold text-primary">
            {new Intl.NumberFormat('en-TZ', { style: 'currency', currency: product.currency }).format(product.price)}
          </p>
          <div className="flex-wrap gap-2 flex">
            <Badge variant="outline">{product.storage}</Badge>
            <Badge variant="outline">{product.color}</Badge>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}

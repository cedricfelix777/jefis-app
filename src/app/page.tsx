import { ProductCard } from "@/components/product-card";
import { products } from "@/lib/data";
import { events } from "@/lib/events-data";
import { EventCard } from "@/components/event-card";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { ReelsRow } from "@/components/reels-row";
import { TrendingUp, Sparkles, ArrowRight, Video, RefreshCw, Compass, ShieldCheck, Home as HomeIcon } from "lucide-react";
import { TickerTape } from "@/components/ticker-tape";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ForYouAlgorithmModal } from "@/components/for-you-algorithm-modal";
import { RentalCard } from "@/components/rental-card";

const categoriesOrder = [
  { name: "Rentals & Accommodations", slug: "rental", specialized: true },
  { name: "Phones", slug: "phone" },
  { name: "Cars & Motors", slug: "car" },
  { name: "PCs", slug: "pc" },
  { name: "Gadgets", slug: "gadget" },
  { name: "Clothes/Fittings", slug: "clothes" },
  { name: "Shoes", slug: "shoes" },
  { name: "Home Appliances", slug: "appliance" },
  { name: "Furniture", slug: "furniture" },
  { name: "Hardware", slug: "hardware" },
  { name: "Services", slug: "services" },
  { name: "Construction", slug: "construction" },
  { name: "Decoratives", slug: "decoratives" },
  { name: "Stays & Eats", slug: "stays-eats" },
  { name: "Consulting", slug: "consulting" },
  { name: "Events", slug: "events" }
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ query?: string; subCategory?: string; country?: string; city?: string }>;
}) {
  const resolvedParams = await searchParams;
  
  const newsItems = [
    "Welcome to Jefis: Your All-in-One Digital Lifestyle Ecosystem! 🌍",
    "Estel AI: High-precision SQL search and privacy management active. ✨",
    "Gaming Zone: Classic Checkers and multiplayer Last Card now live! 🎮",
    "Rentals: List your property or book an accommodation today! 🏠",
  ];

  return (
    <div className="container py-8 space-y-12 pb-24">
      <div className="-mx-4 -mt-8 mb-8">
        <TickerTape items={newsItems} variant="primary" />
      </div>

      {/* For You Section */}
      <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-headline font-bold flex items-center gap-2 italic uppercase tracking-tighter">
                <Sparkles className="text-primary h-6 w-6" />
                Ecosystem Feed
              </h2>
              <ForYouAlgorithmModal />
            </div>
            <Button variant="ghost" size="sm" className="rounded-full h-8 px-3 gap-1.5 text-[10px] font-black uppercase tracking-widest opacity-60 hover:opacity-100">
              <RefreshCw className="h-3 w-3" /> Sync Data
            </Button>
          </div>
          
          <div className="bg-muted/20 rounded-[2.5rem] p-10 border-2 border-dashed flex flex-col items-center justify-center text-center space-y-6">
              <div className="h-16 w-16 rounded-3xl bg-background flex items-center justify-center shadow-lg ring-4 ring-primary/5">
                <Compass className="h-8 w-8 text-primary animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black italic uppercase tracking-tighter">Evolving Personalization</h3>
                <p className="text-sm text-muted-foreground max-w-xs mx-auto leading-relaxed">
                  Start interacting with listings, games, and discussions to help Estel AI optimize your Jefis experience.
                </p>
              </div>
              <Button size="sm" className="rounded-full px-6 font-bold" asChild>
                <Link href="/socialize">Join Discussions</Link>
              </Button>
          </div>
      </section>

      <div className="space-y-6 pt-4 border-t">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-2 italic uppercase tracking-tighter">
              <TrendingUp className="text-primary h-6 w-6" />
              Community Spotlight
            </h2>
          </div>
          <ScrollArea className="w-full">
            <div className="flex space-x-4 pb-4 px-2">
              {events.map((event) => (
                <div key={event.id} className="w-72 sm:w-80 flex-shrink-0">
                  <EventCard event={event} />
                </div>
              ))}
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
      </div>

      <div className="py-8 border-y border-dashed">
        <div className="flex items-center justify-between mb-6 px-2">
            <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter">
                <Video className="text-primary h-6 w-6" />
                Immersive Reels
            </h2>
            <Button variant="link" asChild className="font-black uppercase tracking-widest text-[10px] text-primary">
                <Link href="/reels">View All Reels <ArrowRight className="ml-1 h-3 w-3"/></Link>
            </Button>
        </div>
        <ReelsRow type="business" />
      </div>

      <div className="space-y-16">
        {categoriesOrder.map((cat) => (
            <CategorySection key={cat.slug} category={cat} />
        ))}
      </div>
    </div>
  );
}

function CategorySection({ category }: { category: { name: string, slug: string, specialized?: boolean } }) {
    if (category.slug === 'events') return null;

    const filtered = products.filter(p => p.category.toLowerCase() === category.slug.toLowerCase()).slice(0, 6);
    if (filtered.length === 0) return null;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between px-2">
                <Link href={`/category/${category.slug.toLowerCase()}`} className="group">
                  <h2 className="text-2xl font-headline font-bold flex items-center gap-3 italic uppercase tracking-tighter group-hover:text-primary transition-colors">
                      {category.slug === 'rental' ? <HomeIcon className="h-6 w-6 text-primary" /> : <ShieldCheck className="h-6 w-6 text-primary opacity-0 group-hover:opacity-100 transition-opacity" />}
                      {category.name} Market
                  </h2>
                </Link>
                <Button variant="link" className="text-primary font-black uppercase tracking-tighter text-[10px]" asChild>
                    <Link href={`/category/${category.slug.toLowerCase()}`}>View All <ArrowRight className="ml-1 h-3 w-3"/></Link>
                </Button>
            </div>
            <ScrollArea className="w-full">
                <div className="flex space-x-6 pb-6 px-2">
                    {filtered.map((product) => (
                        <div key={product.id} className="w-64 sm:w-72 flex-shrink-0">
                            {category.slug === 'rental' ? (
                                <RentalCard rental={product} />
                            ) : (
                                <ProductCard product={product} />
                            )}
                        </div>
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </div>
    );
}

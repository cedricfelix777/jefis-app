"use client";

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Star, MapPin, Calendar, Users, Trash2 } from 'lucide-react';
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';

const TYPES = ["Festival", "Conference", "Concert", "Workshop", "Sports", "Networking", "Exhibition", "Other"];

export default function PublishEventPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Poster", description: "Upload at least one event poster." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const eventName = formData.get("eventName");

      const newListing = {
        userId: user.uid,
        category: "event",
        title: eventName as string,
        eventName: eventName,
        eventType: formData.get("eventType"),
        dateTime: formData.get("dateTime"),
        location: { city: formData.get("location") as string, area: "General" },
        venueName: formData.get("venue"),
        price: Number(formData.get("price")),
        capacity: Number(formData.get("capacity")),
        organizer: formData.get("organizer"),
        contact: formData.get("contact"),
        description: formData.get("description"),
        images: imageUrls,
        ticketsRemaining: Number(formData.get("capacity")),
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: formData.get("organizer") as string,
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("location") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Event Live! 🎟️", description: "Tickets are now on sale." });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back
      </Button>

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3">
              <Star className="h-8 w-8 text-primary" />
              List an Event
            </CardTitle>
            <CardDescription>Reach thousands of attendees in the ecosystem.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1 text-center block">Event Posters & Media</Label>
                <MediaCapture onUpload={(u) => setImageUrls(p => [...p, u])} className="w-full" />
                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-2 gap-4 animate-in zoom-in-95">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative aspect-[3/4] rounded-2xl overflow-hidden border-2 group bg-muted shadow-lg">
                                <img src={url} alt="Poster" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                    <ImageEditor 
                                        imageUrl={url}
                                        userId={user?.uid || ''}
                                        onSave={(e) => { const n = [...imageUrls]; n[idx] = typeof e === "string" ? e : URL.createObjectURL(e); setImageUrls(n); }}
                                        className="h-8 text-[10px] font-black uppercase bg-white text-black"
                                    />
                                    <button onClick={() => setImageUrls(p => p.filter((_, i) => i !== idx))} type="button" className="h-8 w-20 bg-red-600 text-white rounded-full text-[10px] font-black flex items-center justify-center gap-1.5">
                                        <Trash2 className="h-3.5 w-3.5" /> Remove
                                    </button>
                                </div>
                                {idx === 0 && <div className="absolute top-2 right-2 bg-primary text-white text-[8px] font-black px-2 py-0.5 rounded-full">Main</div>}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Event Name</Label>
                <Input name="eventName" placeholder="e.g. Nyama Choma 2025" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Event Type</Label>
                <Select name="eventType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Date & Time</Label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input name="dateTime" type="datetime-local" required className="rounded-2xl h-12 pl-11" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Venue Name</Label>
                <div className="relative">
                   <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                   <Input name="venue" placeholder="e.g. Mlimani City" required className="rounded-2xl h-12 pl-11" />
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Price per Ticket (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Total Capacity</Label>
                <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input name="capacity" type="number" placeholder="No. of tickets" required className="rounded-2xl h-12 pl-11" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Event Description (Min 50 chars)</Label>
              <Textarea name="description" placeholder="What should attendees expect? Performers, schedule, age limits..." required minLength={50} className="rounded-2xl h-32" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Organizer Name</Label>
                <Input name="organizer" placeholder="Company or Individual" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Contact Phone/Email</Label>
                <Input name="contact" placeholder="For inquiries..." required className="rounded-2xl h-12" />
              </div>
              <input type="hidden" name="location" value="Dar es Salaam" />
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Post Event"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

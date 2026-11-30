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
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Loader2, Utensils, X, MapPin, Trash2, Info } from 'lucide-react';
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';

const TYPES = ["Hotel", "Airbnb", "Restaurant", "Cafe", "Guest House", "Hostel", "Lounge"];
const AMENITIES = ["WiFi", "Parking", "Pool", "Garden", "AC", "Breakfast", "Bar", "Gym"];
const CITIES = ["Dar es Salaam", "Arusha", "Mwanza", "Dodoma", "Zanzibar"];

export default function PublishStaysEatsPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]);
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (imageUrls.length < 3) return toast({ variant: "destructive", title: "Insufficient Media", description: "Upload at least 3 photos." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const name = formData.get("name");

      const newListing = {
        userId: user.uid,
        category: "stays-eats",
        title: name as string,
        type: formData.get("type"),
        name: name,
        price: Number(formData.get("price")),
        capacity: Number(formData.get("capacity")),
        location: { city: formData.get("location") as string, area: "General" },
        amenities: selectedAmenities,
        contactLink: formData.get("contact"),
        description: formData.get("description"),
        images: imageUrls,
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Host",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("location") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Destination Listed! 🏨", description: "Your place is now visible." });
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
              <Utensils className="h-8 w-8 text-primary" />
              Stays & Eats
            </CardTitle>
            <CardDescription>List your hospitality business or venue.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1">Venue Gallery (Min 3)</Label>
                <MediaCapture onUpload={(u) => setImageUrls(p => [...p, u])} className="w-full" />
                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-4">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border-2 group bg-muted">
                                <img src={url} alt="Venue" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5">
                                    <ImageEditor 
                                        imageUrl={url}
                                        userId={user?.uid || ''}
                                        onSave={(e) => { const n = [...imageUrls]; n[idx] = typeof e === "string" ? e : URL.createObjectURL(e); setImageUrls(n); }}
                                        className="h-7 text-[8px] font-black uppercase bg-white text-black"
                                    />
                                    <button onClick={() => setImageUrls(p => p.filter((_, i) => i !== idx))} type="button" className="h-7 w-16 bg-red-600 text-white rounded-full text-[8px] font-black flex items-center justify-center gap-1">
                                        <Trash2 className="h-2.5 w-2.5" /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Category Type</Label>
                <Select name="type" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Business / Place Name</Label>
                <Input name="name" placeholder="e.g. Blue Lagoon Resort" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Price per Night / Meal (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
              <div className="space-y-2">
                <Label>Capacity (Rooms or Seats)</Label>
                <Input name="capacity" type="number" placeholder="Number..." required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-primary">
                <Info className="h-4 w-4" />
                <span className="text-xs font-black uppercase tracking-widest">Amenities</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-muted/20 p-4 rounded-3xl">
                {AMENITIES.map(a => (
                  <div key={a} className="flex items-center space-x-2">
                    <Checkbox id={a} onCheckedChange={() => handleAmenityToggle(a)} />
                    <label htmlFor={a} className="text-xs font-bold leading-none cursor-pointer">{a}</label>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Detailed Description (Min 40 chars)</Label>
              <Textarea name="description" placeholder="Describe ambiance, proximity, house rules, menu highlights..." required minLength={40} className="rounded-2xl h-32" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Location</Label>
                <Select name="location" required>
                   <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="City" /></SelectTrigger>
                   <SelectContent>{CITIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Contact / Booking URL</Label>
                <Input name="contact" placeholder="Phone or website..." required className="rounded-2xl h-12" />
              </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish Venue"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

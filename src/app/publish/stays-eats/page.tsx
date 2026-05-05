
'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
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
import { ArrowLeft, Loader2, Utensils, Upload, X, MapPin, Info } from 'lucide-react';
import Image from 'next/image';

const TYPES = ["Hotel", "Airbnb", "Restaurant", "Cafe", "Guest House", "Hostel", "Lounge"];
const AMENITIES = ["WiFi", "Parking", "Pool", "Garden", "AC", "Breakfast", "Bar", "Gym"];
const CITIES = ["Dar es Salaam", "Arusha", "Mwanza", "Dodoma", "Zanzibar"];

export default function PublishStaysEatsPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<{ file: File; preview: string }[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newFiles = Array.from(files).map(f => ({ file: f, preview: URL.createObjectURL(f) }));
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]);
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (mediaFiles.length < 3) return toast({ variant: "destructive", title: "Insufficient Media", description: "Upload at least 3 photos." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const imageUrls: string[] = [];
      for (const m of mediaFiles) {
        const storageRef = ref(storage, `listings/stays/${user.uid}/${Date.now()}_${m.file.name}`);
        const res = await uploadBytes(storageRef, m.file);
        const url = await getDownloadURL(res.ref);
        imageUrls.push(url);
      }

      const newListing = {
        userId: user.uid,
        category: "stays-eats",
        type: formData.get("type"),
        name: formData.get("name"),
        price: Number(formData.get("price")),
        capacity: Number(formData.get("capacity")),
        location: formData.get("location"),
        amenities: selectedAmenities,
        contactLink: formData.get("contact"),
        description: formData.get("description"),
        imageUrls,
        postedAt: serverTimestamp(),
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

      await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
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
            <div className="space-y-4">
              <Label>Venue Gallery (Min 3 photos)</Label>
              <div className="grid grid-cols-4 gap-3">
                {mediaFiles.map((m, i) => (
                  <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border group">
                    <Image src={m.preview} alt="Preview" fill className="object-cover" />
                    <button type="button" className="absolute top-1 right-1 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100" onClick={() => setMediaFiles(prev => prev.filter((_, idx) => idx !== i))}>
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
                {mediaFiles.length < 15 && (
                  <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border-4 border-dashed flex flex-col items-center justify-center hover:bg-muted/30">
                    <Upload className="h-5 w-5 text-muted-foreground" />
                    <span className="text-[10px] font-bold mt-1 text-muted-foreground">Add</span>
                  </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" multiple />
            </div>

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

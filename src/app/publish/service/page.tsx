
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
import { ArrowLeft, Loader2, Wrench, Upload, Calendar } from 'lucide-react';
import Image from 'next/image';

const SERVICE_TYPES = ["Plumbing", "Electrical", "Carpentry", "Cleaning", "Tuition", "Gardening", "Moving", "Repair", "Painting", "Tailoring", "Other"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function PublishServicePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageFile, setImageFile] = useState<{ file: File; preview: string } | null>(null);
  const [availability, setAvailability] = useState<string[]>([]);
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDayToggle = (day: string) => {
    setAvailability(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile({ file, preview: URL.createObjectURL(file) });
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      let imageUrl = "";
      if (imageFile) {
        const storageRef = ref(storage, `listings/services/${user.uid}/${Date.now()}_${imageFile.file.name}`);
        const res = await uploadBytes(storageRef, imageFile.file);
        imageUrl = await getDownloadURL(res.ref);
      }

      const newListing = {
        userId: user.uid,
        category: "service",
        serviceType: formData.get("serviceType"),
        price: Number(formData.get("price")),
        experienceYears: Number(formData.get("experience")),
        availabilityDays: availability,
        timeRange: formData.get("timeRange"),
        location: formData.get("location"),
        certifications: formData.get("certifications"),
        description: formData.get("description"),
        imageUrls: imageUrl ? [imageUrl] : [],
        postedAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Service Pro",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("location") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
      toast({ title: "Service Listed! 🛠️", description: "You are now visible to clients." });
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
              <Wrench className="h-8 w-8 text-primary" />
              List a Service
            </CardTitle>
            <CardDescription>Connect with clients needing your specific skills.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Service Category</Label>
                <Select name="serviceType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{SERVICE_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Hourly Rate / Flat Fee (TZS)</Label>
                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-bold text-primary" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Years of Experience</Label>
                <Input name="experience" type="number" required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Locations Served (Cities)</Label>
                <Input name="location" placeholder="e.g. Dar, Arusha" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-primary">
                <Calendar className="h-4 w-4" />
                <span className="text-xs font-black uppercase tracking-widest">Availability</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-muted/20 p-4 rounded-3xl">
                {DAYS.map(day => (
                  <div key={day} className="flex items-center space-x-2">
                    <Checkbox id={day} onCheckedChange={() => handleDayToggle(day)} />
                    <label htmlFor={day} className="text-xs font-bold leading-none cursor-pointer">{day.substring(0,3)}</label>
                  </div>
                ))}
              </div>
              <div className="space-y-2">
                <Label>Time Range (e.g. 8AM - 5PM)</Label>
                <Input name="timeRange" placeholder="Working hours..." className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description (Min 30 chars)</Label>
              <Textarea name="description" placeholder="List your specific skills, tools you use, and areas of expertise..." required minLength={30} className="rounded-2xl h-32" />
            </div>

            <div className="space-y-2">
              <Label>Certifications (Optional)</Label>
              <Input name="certifications" placeholder="e.g. VETA Certified, Licensed Electrician" className="rounded-2xl h-12" />
            </div>

            <div className="space-y-4">
              <Label>Profile / Portfolio Photo (Optional)</Label>
              <div 
                className="h-32 w-32 rounded-3xl border-4 border-dashed flex flex-col items-center justify-center relative overflow-hidden bg-muted/30 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                {imageFile ? (
                  <Image src={imageFile.preview} alt="Preview" fill className="object-cover" />
                ) : (
                  <Upload className="h-6 w-6 text-muted-foreground" />
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "List My Service"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

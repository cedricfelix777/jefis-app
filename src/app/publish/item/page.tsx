'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tag, Plus, Loader2, Trash2, Smartphone, Sparkles, X, Zap, Calendar, ShieldCheck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp, Timestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { MediaCapture } from "@/components/media-capture";
import { ImageEditor } from "@/components/image-editor";
import { cn } from "@/lib/utils";
import Image from 'next/image';

export default function PublishItemPage() {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleTime, setScheduledTime] = useState('');
  const [postToReels, setPostToReels] = useState(false);
  
  const { toast } = useToast();
  const { user, firestore } = useFirebase() || {};
  const router = useRouter();

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return router.push('/login');
    if (imageUrls.length === 0) return toast({ variant: 'destructive', title: 'Media Required' });
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    
    try {
        const listingData = {
            userId: user.uid,
            category: formData.get("category"),
            title: formData.get("brand"),
            brand: formData.get("brand"),
            model: formData.get("model"),
            price: Number(formData.get("price")),
            location: { city: formData.get("location") as string, area: "General" },
            description: formData.get("description"),
            images: imageUrls,
            createdAt: serverTimestamp(),
            scheduledAt: isScheduled ? Timestamp.fromDate(new Date(scheduleTime)) : null,
            status: isScheduled ? 'scheduled' : 'available',
            postToReels: postToReels,
            seller: {
                id: user.uid,
                displayName: user.displayName,
                avatarUrl: user.photoURL,
                verifiedStatus: false,
                location: formData.get("location") as string,
            }
        };

        await addDocumentNonBlocking(collection(firestore!, 'listings'), listingData);
        
        if (postToReels) {
            await addDocumentNonBlocking(collection(firestore!, 'reels'), {
                ...listingData,
                type: 'business',
                videoUrl: imageUrls[0], 
                status: 'pending'
            });
        }

        toast({ title: isScheduled ? "Node Scheduled ✨" : "Business Node Deployed! 🚀" });
        router.push('/');
    } catch (error) {
        toast({ variant: "destructive", title: "Sync Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary text-white p-10 text-center">
            <Zap className="mx-auto h-12 w-12 mb-4 animate-pulse" />
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Strategic Deployment</CardTitle>
            <CardDescription className="text-white/80 font-medium">Coordinate your marketplace node.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Visual Media</Label>
                <MediaCapture onUpload={(url) => setImageUrls(p => [...p, url])} />
                <div className="grid grid-cols-4 gap-3">
                    {imageUrls.map((url, i) => (
                        <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border-2 group bg-muted shadow-sm">
                            <Image src={url} alt="Item preview" fill sizes="150px" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setImageUrls(p => p.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"><X className="h-3 w-3"/></button>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Brand Node</Label>
                    <Input name="brand" placeholder="e.g. Apple" required className="h-12 rounded-xl" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Target Category</Label>
                    <Select name="category" required>
                        <SelectTrigger className="h-12 rounded-xl"><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="phone">Phones</SelectItem>
                            <SelectItem value="car">Cars</SelectItem>
                            <SelectItem value="pc">PC</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-dashed">
                <div className="flex items-center justify-between p-4 bg-primary/5 rounded-2xl border border-primary/20">
                    <div className="space-y-0.5">
                        <p className="text-sm font-black italic uppercase tracking-tighter">Broadcast to Reels</p>
                        <p className="text-[10px] opacity-60">Convert listing to vertical video node.</p>
                    </div>
                    <Switch checked={postToReels} onCheckedChange={setPostToReels} />
                </div>

                <div className="flex items-center justify-between p-4 bg-muted/30 rounded-2xl border">
                    <div className="space-y-0.5">
                        <p className="text-sm font-black italic uppercase tracking-tighter">Schedule Signal</p>
                        <p className="text-[10px] opacity-60">Archive now, deploy at specific time.</p>
                    </div>
                    <Switch checked={isScheduled} onCheckedChange={setIsScheduled} />
                </div>

                {isScheduled && (
                    <div className="animate-in slide-in-from-top-4">
                        <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Deployment Time</Label>
                        <Input type="datetime-local" value={scheduleTime} onChange={e => setScheduledTime(e.target.value)} className="h-12 rounded-xl mt-2" />
                    </div>
                )}
            </div>

            <Textarea name="description" placeholder="Strategic description..." required className="min-h-[120px] rounded-2xl p-5" />
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Asking Value (TZS)</Label>
                    <Input name="price" type="number" required className="h-12 rounded-xl font-black text-primary" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60">Coordinate (City)</Label>
                    <Input name="location" placeholder="e.g. Dar" required className="h-12 rounded-xl" />
                </div>
            </div>

          </CardContent>
          <CardFooter className="p-10 bg-muted/10">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin" /> : "Deploy Business Node"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

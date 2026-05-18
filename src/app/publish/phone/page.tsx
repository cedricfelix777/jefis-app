
'use client';

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp, Timestamp, getDocs, doc, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Smartphone, Zap, Info, X, Globe, FileText, Trash2, Sparkles } from "lucide-react";
import { countries, CURRENCIES } from "@/lib/filterConfig";
import { OfferPublishSection, type OfferData } from "@/components/offer-publish-section";
import { Switch } from "@/components/ui/switch";
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';
import { AudienceSelector, type AudienceType } from "@/components/audience-selector";
import { IntegrityWarning } from "@/components/integrity-warning";

const BRANDS = ["Apple", "Samsung", "Google", "Tecno", "Xiaomi", "OnePlus", "Infinix", "Oppo", "Huawei"];

export default function PublishPhonePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [condition, setCondition] = useState<string>("New");
  const [price, setPrice] = useState<string>("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [currency, setCurrency] = useState('TZS');
  const [selectedCountryCode, setSelectedCountryCode] = useState('TZ');
  const [offerData, setOfferData] = useState<OfferData | null>(null);
  const [hasFixedPrice, setHasFixedPrice] = useState(true);
  const [audience, setAudience] = useState<AudienceType>('everyone');
  const [integrityConfirmed, setIntegrityConfirmed] = useState(false);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const selectedCountry = countries.find(c => c.code === selectedCountryCode);

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !firestore) return router.push("/login");
    if (!integrityConfirmed) return toast({ variant: "destructive", title: "Integrity Required", description: "You must confirm the accuracy of your listing." });
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Media", description: "Please upload at least one photo." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const newListing = {
        userId: user.uid,
        category: "Phone",
        brand: formData.get("brand"),
        model: formData.get("model"),
        storage: formData.get("storage"),
        condition,
        hasFixedPrice,
        price: hasFixedPrice ? Number(price) : 0,
        currency,
        description: formData.get("description"),
        postedAt: serverTimestamp(),
        likes: 0,
        status: "available",
        audience,
        seller: {
          id: user.uid,
          displayName: user.displayName || "Merchant",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("city") as string,
          contact: formData.get("contact") as string,
        },
        imageUrls,
      };

      await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
      toast({ title: "Listing Live! 📱✨" });
      router.push("/");
    } catch (error) {
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      <Button variant="ghost" onClick={() => router.back()} className="rounded-full h-12 px-6 gap-2">
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary/5 border-b pb-8">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
              <Smartphone className="h-8 w-8 text-primary" />
              Publish Listing
            </CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">Deployment Portal for Jefis Trade.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1">Visual Media</Label>
                <MediaCapture onUpload={(url) => setImageUrls(prev => [...prev, url])} />
                <div className="grid grid-cols-4 gap-2">
                    {imageUrls.map((url, i) => (
                        <div key={i} className="aspect-square relative rounded-xl overflow-hidden border bg-muted">
                            <img src={url} className="w-full h-full object-cover" />
                            <button type="button" onClick={() => setImageUrls(p => p.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1"><X className="h-3 w-3" /></button>
                        </div>
                    ))}
                </div>
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase opacity-60">Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner"><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase opacity-60">Model</Label>
                <Input name="model" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
              </div>
            </div>

            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase opacity-60">Asking Price (TZS)</Label>
                <Input name="price" type="number" required value={price} onChange={e => setPrice(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
            </div>

            <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase opacity-60">Full Description</Label>
                <Textarea name="description" required className="min-h-[120px] rounded-2xl bg-muted/30 border-none shadow-inner p-4" />
            </div>

            <IntegrityWarning 
                checked={integrityConfirmed} 
                onCheckedChange={setIntegrityConfirmed} 
            />
          </CardContent>
          
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading || !integrityConfirmed}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Listing</>}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

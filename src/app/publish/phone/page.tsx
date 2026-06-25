'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Smartphone, Sparkles, X, Trash2 } from "lucide-react";
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';
import { IntegrityWarning } from "@/components/integrity-warning";
import { generateQueryEmbedding } from "@/ai/flows/search-intent-flow";
import { SafeImage } from "@/components/SafeImage";

const BRANDS = ["Apple", "Samsung", "Google", "Tecno", "Xiaomi", "OnePlus", "Infinix", "Oppo", "Huawei"];

export default function PublishPhonePage() {
  const [isUploading, setIsUploading] = useState(false);
  const [price, setPrice] = useState<string>("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [integrityConfirmed, setIntegrityConfirmed] = useState(false);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !firestore) return router.push("/login");
    if (!integrityConfirmed) return toast({ variant: "destructive", title: "Integrity Required" });
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Media" });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    const brand = formData.get("brand") as string;
    const model = formData.get("model") as string;
    const description = formData.get("description") as string;

    try {
      // Generate Semantic Embedding for Vector Search
      const embedding = await generateQueryEmbedding(`${brand} ${model} ${description}`);

      const newListing = {
        userId: user.uid,
        category: "phone",
        categorySlug: "phone",
        title: `${brand} ${model}`,
        brand,
        model,
        price: Number(price),
        currency: "TZS",
        description,
        images: imageUrls,
        embedding, // Store vector for semantic search
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        likes: 0,
        status: "available",
        location: {
          city: formData.get("city") as string || "Dar es Salaam",
          area: formData.get("area") as string || "General"
        },
        seller: {
          id: user.uid,
          displayName: user.displayName || "Merchant",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("city") as string,
          contact: formData.get("contact") as string,
        },
      };

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Listing Live! 📱✨", description: "Semantic vector generated for optimal discovery." });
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
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center justify-center gap-3">
              <Smartphone className="h-8 w-8 text-primary" />
              Publish Listing
            </CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">High-Performance Deployment Portal.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <div className="flex items-center justify-between px-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Visual Media & Identity</Label>
                    <span className="text-[10px] font-bold text-muted-foreground">{imageUrls.length}/10 Photos</span>
                </div>
                
                <MediaCapture onUpload={(url) => setImageUrls(prev => [...prev, url])} />

                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 animate-in zoom-in-95">
                        {imageUrls.map((url, i) => (
                            <div key={i} className="aspect-square relative rounded-[1.5rem] overflow-hidden border-2 group bg-muted shadow-sm">
                                <SafeImage src={url} alt="Phone preview" fill className="object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                    <ImageEditor 
                                        imageUrl={url} 
                                        userId={user?.uid || ''} 
                                        onSave={(newUrl) => {
                                            const next = [...imageUrls];
                                            next[i] = newUrl;
                                            setImageUrls(next);
                                        }}
                                        className="h-8 text-[10px] font-black uppercase tracking-tighter bg-white text-black"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setImageUrls(p => p.filter((_, idx) => idx !== i))} 
                                        className="h-8 w-20 bg-red-600 text-white rounded-full text-[10px] font-black uppercase tracking-tighter flex items-center justify-center gap-1.5"
                                    >
                                        <Trash2 className="h-3 w-3" /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="publish-brand" className="text-[10px] font-black uppercase opacity-60 ml-1">Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger id="publish-brand" className="rounded-2xl h-12 bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="Brand" /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="publish-model" className="text-[10px] font-black uppercase opacity-60 ml-1">Model</Label>
                <Input id="publish-model" name="model" required className="rounded-2xl h-12 bg-muted/30 border-none shadow-inner font-bold" />
              </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="publish-price" className="text-[10px] font-black uppercase opacity-60 ml-1">Asking Price (TZS)</Label>
                <Input id="publish-price" name="price" type="number" required value={price} onChange={e => setPrice(e.target.value)} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
            </div>

            <div className="space-y-2">
                <Label htmlFor="publish-description" className="text-[10px] font-black uppercase opacity-60 ml-1">Full Description</Label>
                <Textarea id="publish-description" name="description" placeholder="Include storage, state, battery health etc." required className="min-h-[120px] rounded-2xl bg-muted/30 border-none shadow-inner p-4 font-medium" />
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
                 <div className="space-y-2">
                    <Label htmlFor="publish-city" className="text-[10px] font-black uppercase opacity-60 ml-1">Location / Area</Label>
                    <Input id="publish-city" name="city" placeholder="e.g. Kinondoni, Dar" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="publish-contact" className="text-[10px] font-black uppercase opacity-60 ml-1">Contact Protocol</Label>
                    <Input id="publish-contact" name="contact" placeholder="+255..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
            </div>

            <IntegrityWarning checked={integrityConfirmed} onCheckedChange={setIntegrityConfirmed} />
          </CardContent>
          
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading || !integrityConfirmed}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Smart Listing</>}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

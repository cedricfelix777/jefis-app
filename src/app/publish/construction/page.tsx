"use client";

import { useState, useRef, useEffect } from 'react';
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
import { ArrowLeft, Loader2, HardHat, Trash2, Calculator } from 'lucide-react';
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';

const ITEM_TYPES = ["Cement", "Iron Rods", "Bricks", "Sand", "Gravel", "Tiles", "Paint", "Plywood", "Timber", "Other"];
const UNITS = ["bags", "tons", "m3", "liters", "pcs"];

export default function PublishConstructionPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [quantity, setQuantity] = useState<string>("1");
  const [unitPrice, setUnitPrice] = useState<string>("0");
  const [totalPrice, setTotalPrice] = useState<number>(0);
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const q = parseFloat(quantity) || 0;
    const u = parseFloat(unitPrice) || 0;
    setTotalPrice(q * u);
  }, [quantity, unitPrice]);

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Photo" });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const itemType = formData.get("itemType");

      const newListing = {
        userId: user.uid,
        category: "construction",
        title: `${itemType} Supply`,
        itemType: itemType,
        quantity: Number(quantity),
        unit: formData.get("unit"),
        unitPrice: Number(unitPrice),
        price: totalPrice,
        qualityGrade: formData.get("qualityGrade"),
        bulkOrders: formData.get("bulkOrders") === "yes",
        description: formData.get("description"),
        location: { city: formData.get("location") as string, area: "General" },
        images: imageUrls,
        postedAt: serverTimestamp(),
        createdAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Supplier",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          location: formData.get("location") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "listings"), newListing);
      toast({ title: "Material Listed! 🏗️", description: "Supply is now live." });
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
              <HardHat className="h-8 w-8 text-primary" />
              Construction Materials
            </CardTitle>
            <CardDescription>Supply the backbone of new developments.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            <section className="space-y-6">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1">Material Media</Label>
                <MediaCapture onUpload={(u) => setImageUrls(p => [...p, u])} className="w-full" />
                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-4">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border-2 group bg-muted">
                                <img src={url} alt="Material" className="w-full h-full object-cover" />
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
                <Label>Material Type</Label>
                <Select name="itemType" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                  <SelectContent>{ITEM_TYPES.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quality Grade</Label>
                <Select name="qualityGrade" defaultValue="A">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="A">Grade A (Premium)</SelectItem>
                    <SelectItem value="B">Grade B (Standard)</SelectItem>
                    <SelectItem value="C">Grade C (Budget)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} required className="rounded-2xl h-12" />
              </div>
              <div className="space-y-2">
                <Label>Unit</Label>
                <Select name="unit" defaultValue="bags">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>{UNITS.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-primary">
                <Calculator className="h-4 w-4" />
                <span className="text-xs font-black uppercase tracking-widest">Pricing</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label>Unit Price (TZS)</Label>
                  <Input type="number" value={unitPrice} onChange={e => setUnitPrice(e.target.value)} required className="rounded-2xl h-12" />
                </div>
                <div className="space-y-2">
                  <Label>Estimated Total</Label>
                  <div className="h-12 flex items-center px-4 bg-muted/40 rounded-2xl font-black text-primary">
                    TZS {totalPrice.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
               <div className="space-y-2">
                <Label>Bulk Orders Accepted?</Label>
                <Select name="bulkOrders" defaultValue="yes">
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="yes">Yes</SelectItem>
                    <SelectItem value="no">No</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Location / Depot</Label>
                <Input name="location" placeholder="City or Region" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea name="description" placeholder="Brand, origin, specific dimensions, delivery details..." required className="rounded-2xl h-32" />
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish Supply"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

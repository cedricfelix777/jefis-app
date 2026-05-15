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
import { ArrowLeft, Loader2, Smartphone, Zap, Info, X, Globe, FileText, Trash2 } from "lucide-react";
import { countries, CURRENCIES } from "@/lib/filterConfig";
import { OfferPublishSection, type OfferData } from "@/components/offer-publish-section";
import { Switch } from "@/components/ui/switch";
import { MediaCapture } from '@/components/media-capture';
import { ImageEditor } from '@/components/image-editor';
import { AudienceSelector, type AudienceType } from "@/components/audience-selector";
import { cn } from "@/lib/utils";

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
  
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();

  const selectedCountry = countries.find(c => c.code === selectedCountryCode);

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user || !firestore) return router.push("/login");
    if (imageUrls.length === 0) return toast({ variant: "destructive", title: "Missing Media", description: "Please upload at least one photo." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      let finalOffer = null;
      if (offerData && hasFixedPrice) {
          finalOffer = {
              active: true,
              discountPercent: offerData.discountType === 'percent' ? offerData.discountValue : undefined,
              discountAmount: offerData.discountType === 'fixed' ? offerData.discountValue : undefined,
              endDate: Timestamp.fromDate(new Date(offerData.endDate)),
              reason: offerData.reason,
              criteria: offerData.criteria,
              createdAt: serverTimestamp()
          };
      }

      const newListing = {
        userId: user.uid,
        category: "Phone",
        brand: formData.get("brand"),
        model: formData.get("model"),
        storage: formData.get("storage"),
        condition: condition,
        hasFixedPrice: hasFixedPrice,
        price: hasFixedPrice ? Number(price) : 0,
        currency: currency,
        description: formData.get("description"),
        postedAt: serverTimestamp(),
        likes: 0,
        status: "available",
        offer: finalOffer,
        audience,
        seller: {
          id: user.uid,
          displayName: user.displayName || "Merchant",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          country: selectedCountry?.name,
          location: formData.get("city") as string,
          contact: formData.get("contact") as string,
        },
        imageUrls: imageUrls,
      };

      const listingDoc = await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
      
      // Activity Center Notification for Followers
      if (audience !== 'private') {
          const followersRef = collection(firestore, 'users', user.uid, 'followers');
          const followersSnap = await getDocs(followersRef);
          followersSnap.forEach(fDoc => {
              const followerId = fDoc.id;
              const notifRef = collection(firestore, 'users', followerId, 'notifications');
              setDoc(doc(notifRef), {
                  type: 'listing',
                  content: `listed a new ${formData.get("brand")} ${formData.get("model")} for sale. 📱`,
                  senderId: user.uid,
                  senderName: user.displayName,
                  senderAvatar: user.photoURL,
                  timestamp: serverTimestamp(),
                  read: false,
                  targetId: listingDoc?.id,
                  targetType: 'listing'
              });
          });
      }

      toast({ title: "Listing Live! 📱", description: "Your phone is now on the marketplace." });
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
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b pb-8">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter flex items-center gap-3">
              <Smartphone className="h-8 w-8 text-primary" />
              Sell Phone
            </CardTitle>
            <CardDescription>Target buyers across East Africa with localized pricing.</CardDescription>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            
            {/* Standardized Media Section */}
            <section className="space-y-6">
                <div className="flex items-center justify-between">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 px-1">Listing Gallery</Label>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase">{imageUrls.length}/10 Photos</span>
                </div>
                
                <MediaCapture 
                    onUpload={(url) => setImageUrls(prev => [...prev, url])}
                    className="w-full"
                />

                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 animate-in fade-in duration-500">
                        {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative aspect-square rounded-2xl overflow-hidden border-2 group bg-muted shadow-sm">
                                <img src={url} alt="Listing preview" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                    <ImageEditor 
                                        imageUrl={url}
                                        userId={user?.uid || ''}
                                        onSave={(edited) => {
                                            const updated = [...imageUrls];
                                            updated[idx] = edited;
                                            setImageUrls(updated);
                                        }}
                                        className="h-8 text-[10px] font-black uppercase tracking-widest bg-white text-black hover:bg-white/90"
                                    />
                                    <Button 
                                        type="button"
                                        variant="destructive" 
                                        size="sm"
                                        className="h-8 rounded-full gap-1.5 font-black uppercase text-[10px]"
                                        onClick={() => setImageUrls(prev => prev.filter((_, i) => i !== idx))}
                                    >
                                        <Trash2 className="h-3 w-3" /> Remove
                                    </Button>
                                </div>
                                {idx === 0 && <div className="absolute top-2 left-2 bg-primary text-white text-[8px] font-black uppercase px-2 py-0.5 rounded-full shadow-lg">Cover</div>}
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Brand</Label>
                <Select name="brand" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select Brand" /></SelectTrigger>
                  <SelectContent>{BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Model</Label>
                <Input name="model" placeholder="e.g. iPhone 15 Pro" required className="rounded-2xl h-12" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Country</Label>
                <Select value={selectedCountryCode} onValueChange={setSelectedCountryCode}>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>{countries.map(c => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>City</Label>
                <Select name="city" required>
                  <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select City" /></SelectTrigger>
                  <SelectContent>{selectedCountry?.cities.map(city => <SelectItem key={city.query} value={city.name}>{city.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-8 pt-6 border-t">
                <AudienceSelector value={audience} onChange={setAudience} />
                <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Condition</Label>
                    <Select value={condition} onValueChange={setCondition}>
                        <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="New">New / Sealed</SelectItem>
                            <SelectItem value="Used">Used / Refurbished</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-6 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-primary">
                    <Zap className="h-4 w-4 fill-current" />
                    <span className="text-xs font-black uppercase tracking-widest">Pricing Structure</span>
                </div>
                <div className="flex items-center gap-2 bg-muted/40 px-3 py-1.5 rounded-full border">
                    <span className="text-[10px] font-black uppercase opacity-60">Fixed Price Mode</span>
                    <Switch checked={hasFixedPrice} onCheckedChange={setHasFixedPrice} />
                </div>
              </div>
              
              {hasFixedPrice ? (
                <div className="grid grid-cols-3 gap-3 animate-in slide-in-from-top-2">
                    <div className="space-y-2">
                        <Label>Currency</Label>
                        <Select value={currency} onValueChange={setCurrency}>
                            <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                            {CURRENCIES.map(c => (
                                <SelectItem key={c.code} value={c.code}>
                                <div className="flex items-center gap-2">
                                    <span>{c.flag}</span>
                                    <span>{c.code}</span>
                                </div>
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="col-span-2 space-y-2">
                        <Label>Asking Price</Label>
                        <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-primary text-xs">{CURRENCIES.find(c => c.code === currency)?.symbol}</span>
                            <Input name="price" type="number" placeholder="0.00" required value={price} onChange={(e) => setPrice(e.target.value)} className="rounded-2xl h-12 pl-12 font-black text-primary" />
                        </div>
                    </div>
                </div>
              ) : (
                <div className="bg-primary/5 p-6 rounded-[2rem] border-2 border-dashed border-primary/20 flex items-start gap-4 animate-in zoom-in-95">
                    <div className="h-10 w-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                        <FileText className="h-5 w-5" />
                    </div>
                    <div>
                        <p className="text-sm font-black italic uppercase tracking-tighter">Bidding / RFQ Mode Active</p>
                        <p className="text-xs text-muted-foreground font-medium mt-1">Interested buyers will request custom quotations directly from you.</p>
                    </div>
                </div>
              )}
            </div>

            {hasFixedPrice && <OfferPublishSection onOfferChange={setOfferData} />}

            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea name="description" placeholder="Battery health, screen state, storage specs..." required minLength={20} className="min-h-[100px] rounded-2xl p-4" />
            </div>

            <div className="space-y-2">
              <Label>WhatsApp / Contact</Label>
              <Input name="contact" placeholder="+255..." required className="rounded-2xl h-12" />
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish Listing"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

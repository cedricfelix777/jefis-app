
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tag, Plus, Loader2, Trash2, Smartphone, Sparkles, X, Info, CheckCircle2, AlertCircle } from "lucide-react";
import { useState, useMemo, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFirebase } from "@/firebase";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { MediaCapture } from "@/components/media-capture";
import { ImageEditor } from "@/components/image-editor";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { 
  type JefisTag, 
  type JefisTagType, 
  constructionSubCategories, 
  decorativeSubCategories, 
  staysEatsSubCategories, 
  consultingSubCategories,
  phoneSubCategories,
  carSubCategories,
  pcSubCategories,
  applianceSubCategories,
  serviceSubCategories,
  gadgetSubCategories
} from "@/lib/data";
import { cn } from "@/lib/utils";

export default function PublishItemPage() {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [description, setDescription] = useState('');
  const [isNegotiable, setIsNegotiable] = useState(false);
  const [showTip, setShowTip] = useLocalStorage("jefis_publish_tip_seen", true);
  
  // Jefis Tags State
  const [tags, setTags] = useState<Omit<JefisTag, 'id'>[]>([]);
  const [showTagForm, setShowTagForm] = useState(false);
  const [newTagType, setNewTagType] = useState<JefisTagType>('Sale');
  const [newTagExpiry, setNewTagExpiry] = useState('');
  const [newTagDetails, setNewTagDetails] = useState('');

  const { toast } = useToast();
  const { user, firestore } = useFirebase();
  const router = useRouter();

  const subCategoryOptions = useMemo(() => {
    switch (selectedCategory) {
      case 'construction': return Object.values(constructionSubCategories).filter(s => s.query !== '');
      case 'decoratives': return Object.values(decorativeSubCategories).filter(s => s.query !== '');
      case 'stays-eats': return Object.values(staysEatsSubCategories).filter(s => s.query !== '');
      case 'consulting': return Object.values(consultingSubCategories).filter(s => s.query !== '');
      case 'phone': return Object.values(phoneSubCategories).filter(s => s.query !== '');
      case 'car': return Object.values(carSubCategories).filter(s => s.query !== '');
      case 'pc': return Object.values(pcSubCategories).filter(s => s.query !== '');
      case 'appliance': return Object.values(applianceSubCategories).filter(s => s.query !== '');
      case 'services': return Object.values(serviceSubCategories).filter(s => s.query !== '');
      case 'gadget': return Object.values(gadgetSubCategories).filter(s => s.query !== '');
      default: return [];
    }
  }, [selectedCategory]);

  const handleAddTag = () => {
    if (!newTagExpiry || !newTagDetails) {
        toast({ variant: 'destructive', title: "Missing Tag Info", description: "Please provide expiry date and offer details." });
        return;
    }
    setTags(prev => [...prev, { type: newTagType, expiryDate: newTagExpiry, details: newTagDetails }]);
    setNewTagExpiry('');
    setNewTagDetails('');
    setShowTagForm(false);
    toast({ title: "Jefis Tag Attached" });
  };

  const handleRemoveTag = (index: number) => {
    setTags(prev => prev.filter((_, i) => i !== index));
  };

  const handlePublish = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
        router.push('/login');
        return;
    }
    if(imageUrls.length === 0) {
        toast({ variant: 'destructive', title: 'No Media', description: 'Please add at least one photo.' });
        return;
    }
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    
    try {
        const finalTags = tags.map(t => ({ ...t, id: Math.random().toString(36).substring(7) }));

        const newListing = {
            userId: user.uid,
            category: formData.get("category"),
            subCategory: formData.get("subCategory"),
            title: formData.get("brand"),
            brand: formData.get("brand"),
            model: formData.get("model"),
            price: isNegotiable ? 0 : Number(formData.get("price")),
            isNegotiable,
            condition: formData.get("condition"),
            location: {
                city: formData.get("location") as string || "Dar es Salaam",
                area: "General"
            },
            contact: formData.get("contact"),
            description: description,
            images: imageUrls,
            postedAt: serverTimestamp(),
            createdAt: serverTimestamp(),
            likes: 0,
            jefisTags: finalTags,
            seller: {
                id: user.uid,
                displayName: user.displayName || "Merchant",
                avatarUrl: user.photoURL || "",
                verifiedStatus: false,
                location: formData.get("location") as string,
                contact: formData.get("contact") as string,
            }
        };

        await addDocumentNonBlocking(collection(firestore!, 'listings'), newListing);
        toast({ title: "Business Post Published ✨" });
        router.push('/');
    } catch (error) {
        console.error(error);
        toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
      
      {showTip && (
        <div className="bg-blue-600 text-white p-6 rounded-[2rem] flex items-start gap-4 relative shadow-xl shadow-blue-900/10 animate-in slide-in-from-top-4">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <Sparkles className="h-5 w-5" />
            </div>
            <div className="pr-8">
                <p className="text-sm font-black italic uppercase tracking-tighter">Strategic Advice</p>
                <p className="text-xs font-medium leading-relaxed opacity-90 mt-0.5">
                    💡 Listings with 5+ photos and a complete description get 4× more WhatsApp contacts. Take 2 extra minutes to fill everything in.
                </p>
            </div>
            <button onClick={() => setShowTip(false)} className="absolute top-4 right-4 p-1 opacity-60 hover:opacity-100 transition-opacity">
                <X className="h-4 w-4" />
            </button>
        </div>
      )}

      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-none bg-card">
          <CardHeader className="bg-primary/5 border-b pb-8 text-center">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Business Node Deployment</CardTitle>
            <CardDescription className="font-bold text-xs uppercase tracking-widest opacity-60">Establish your presence in the ecosystem.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8 p-8">
            
            <section className="space-y-6">
                <div className="flex items-center justify-between px-1">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Visual Media & Identity</Label>
                    <span className="text-[10px] font-bold text-muted-foreground">{imageUrls.length}/10</span>
                </div>
                <MediaCapture onUpload={(url) => setImageUrls(prev => [...prev, url])} />
                {imageUrls.length > 0 && (
                    <div className="grid grid-cols-4 gap-3 animate-in zoom-in-95">
                        {imageUrls.map((url, i) => (
                            <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border-2 group bg-muted shadow-sm">
                                <img src={url} alt="Listing" className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5">
                                    <ImageEditor 
                                        imageUrl={url} 
                                        userId={user?.uid || ''} 
                                        onSave={(newUrl) => {
                                            const next = [...imageUrls];
                                            next[i] = newUrl;
                                            setImageUrls(next);
                                        }}
                                        className="h-7 text-[8px] font-black uppercase tracking-tighter bg-white text-black"
                                    />
                                    <button 
                                        type="button" 
                                        onClick={() => setImageUrls(p => p.filter((_, idx) => idx !== i))} 
                                        className="h-7 w-16 bg-red-600 text-white rounded-full text-[8px] font-black uppercase tracking-tighter flex items-center justify-center gap-1"
                                    >
                                        <Trash2 className="h-3 w-3" /> Remove
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Primary Category</Label>
                <Select name="category" required onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    <SelectItem value="construction">Construction</SelectItem>
                    <SelectItem value="decoratives">Decoratives</SelectItem>
                    <SelectItem value="stays-eats">Stays & Eats</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                    <SelectItem value="phone">Phones</SelectItem>
                    <SelectItem value="car">Cars & Motors</SelectItem>
                    <SelectItem value="pc">PC / Laptop</SelectItem>
                    <SelectItem value="appliance">Home Appliance</SelectItem>
                    <SelectItem value="services">General Services</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Sub-Category (Optional)</Label>
                <Select name="subCategory">
                  <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue placeholder="Select sub-category" /></SelectTrigger>
                  <SelectContent className="rounded-2xl">
                    {subCategoryOptions.map(opt => (
                      <SelectItem key={opt.query} value={opt.query}>{opt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Listing Title / Brand</Label>
              <Input 
                name="brand" 
                placeholder="e.g. Samsung Galaxy S24 Ultra — 256GB Black" 
                required 
                className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" 
              />
              <p className="text-[9px] font-bold text-muted-foreground px-1 uppercase opacity-60 tracking-widest">
                Be specific: include brand, model, storage, and colour for 3× more views.
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-primary/5">
                <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                        <Label className="text-xs uppercase font-black tracking-widest text-primary flex items-center gap-2">
                            <Tag className="h-4 w-4" /> Jefis Tags
                        </Label>
                        <p className="text-[9px] font-bold text-muted-foreground mt-1 px-1 uppercase opacity-60 tracking-widest">
                            Add 3–5 tags to help buyers find you. e.g. #Samsung #Android #Dar #NewPhone
                        </p>
                    </div>
                    {!showTagForm && tags.length < 4 && (
                         <Button type="button" variant="ghost" size="sm" className="h-8 text-[10px] font-black uppercase gap-1.5" onClick={() => setShowTagForm(true)}>
                            <Plus className="h-3 w-3" /> Add Tag
                        </Button>
                    )}
                </div>

                <div className="flex flex-wrap gap-2">
                    {tags.map((tag, i) => (
                        <div key={i} className="bg-primary/10 text-primary px-3 py-1.5 rounded-full text-[10px] font-black flex items-center gap-2 animate-in zoom-in">
                            {tag.type}: {tag.details.substring(0, 15)}...
                            <button type="button" onClick={() => handleRemoveTag(i)}><X className="h-3 w-3"/></button>
                        </div>
                    ))}
                </div>

                {showTagForm && (
                    <div className="bg-muted/40 p-5 rounded-3xl space-y-4 animate-in slide-in-from-top-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold">Label Type</Label>
                                <Select value={newTagType} onValueChange={(v: any) => setNewTagType(v)}>
                                    <SelectTrigger className="h-10 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                                    <SelectContent className="rounded-xl">
                                        <SelectItem value="Sale">Sale</SelectItem>
                                        <SelectItem value="Discount">Discount</SelectItem>
                                        <SelectItem value="Promotion">Promotion</SelectItem>
                                        <SelectItem value="Markdown">Markdown</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold">Offer Expiry</Label>
                                <Input type="date" value={newTagExpiry} onChange={e => setNewTagExpiry(e.target.value)} className="h-10 rounded-xl bg-background" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] font-bold">Short Offer Details</Label>
                            <Input placeholder="e.g. 20% OFF this weekend only!" value={newTagDetails} onChange={e => setNewTagDetails(e.target.value)} className="h-10 rounded-xl bg-background" />
                        </div>
                        <div className="flex gap-2">
                            <Button type="button" size="sm" className="flex-1 rounded-xl" onClick={handleAddTag}>Attach Tag</Button>
                            <Button type="button" size="sm" variant="ghost" className="flex-1 rounded-xl" onClick={() => setShowTagForm(false)}>Cancel</Button>
                        </div>
                    </div>
                )}
            </div>

            <div className="space-y-3">
                <div className="flex justify-between items-center px-1">
                    <Label className="text-[10px] uppercase font-black tracking-widest opacity-60">Full Description</Label>
                    <span className={cn("text-[9px] font-black uppercase tracking-widest", description.length >= 450 ? "text-red-500" : "text-muted-foreground")}>
                      {description.length} / 500
                    </span>
                </div>
                <Textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value.substring(0, 500))}
                  placeholder="Describe condition (new/used), included accessories, reason for selling, and any defects." 
                  required 
                  className="min-h-[150px] rounded-2xl bg-muted/30 border-none shadow-inner p-5 font-medium" 
                />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div className="space-y-3">
                    <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Asking Price (TZS)</Label>
                    <Input name="price" type="number" placeholder="0" required={!isNegotiable} disabled={isNegotiable} className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-black text-xl text-primary" />
                    <div className="space-y-1 px-1">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="negotiable" checked={isNegotiable} onCheckedChange={(v) => setIsNegotiable(!!v)} />
                          <Label htmlFor="negotiable" className="text-[10px] font-bold uppercase cursor-pointer opacity-60">Price is negotiable</Label>
                        </div>
                        <p className="text-[8px] font-bold text-muted-foreground uppercase">Enter in TZS. Type 0 if price is negotiable.</p>
                    </div>
                </div>
                <div className="space-y-3">
                    <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Contact WhatsApp</Label>
                    <Input name="contact" placeholder="+255712345678" required className="h-14 rounded-2xl bg-muted/30 border-none shadow-inner font-bold" />
                    <p className="text-[9px] font-bold text-muted-foreground px-1 uppercase opacity-60 tracking-widest leading-relaxed">
                      Include country code. Buyers will tap this to message you directly on WhatsApp.
                    </p>
                </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-primary/5">
                 <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Trade Coordinate (City)</Label>
                    <Input name="location" placeholder="e.g. Dar es Salaam" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase opacity-60 ml-1">Condition</Label>
                  <Select name="condition" defaultValue="Used">
                    <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      <SelectItem value="New">Brand New</SelectItem>
                      <SelectItem value="Like New">Like New</SelectItem>
                      <SelectItem value="Used">Used</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : <><Sparkles className="mr-2 h-5 w-5" /> Deploy Node</>}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

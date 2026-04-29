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
import { Upload, X, Tag, Calendar as CalendarIcon, Info, Plus, Loader2 } from "lucide-react";
import { useRef, useState, useMemo } from "react";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Image from "next/image";
import { useFirebase } from "@/firebase";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { addDocumentNonBlocking } from "@/firebase/non-blocking-updates";
import { collection, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { compressImage, checkFileConstraints } from "@/lib/compression";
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

type LocationState = {
    text: string;
    coordinates: { lat: number; lon: number } | null;
  };

type MediaFile = {
    file: Blob;
    previewUrl: string;
    type: 'image' | 'video';
    name?: string;
}

export default function PublishItemPage() {
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [location, setLocation] = useState<LocationState>({ text: '', coordinates: null });
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  // Jefis Tags State
  const [tags, setTags] = useState<Omit<JefisTag, 'id'>[]>([]);
  const [showTagForm, setShowTagForm] = useState(false);
  const [newTagType, setNewTagType] = useState<JefisTagType>('Sale');
  const [newTagExpiry, setNewTagExpiry] = useState('');
  const [newTagDetails, setNewTagDetails] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { storage, user, firestore } = useFirebase();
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

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const currentFilesCount = mediaFiles.length;
    if (files.length + currentFilesCount > 10) {
        toast({ title: "Limit Exceeded", description: `You can only select up to ${10 - currentFilesCount} more files.` });
        return;
    }

    const processedFiles: MediaFile[] = [];
    for (const file of Array.from(files)) {
        const check = checkFileConstraints(file);
        if (!check.isValid) {
            toast({ variant: 'destructive', title: 'File Blocked', description: check.error });
            continue;
        }

        if (file.type.startsWith('image/')) {
            const compressed = await compressImage(file);
            processedFiles.push({ file: compressed.blob, previewUrl: compressed.url, type: 'image', name: compressed.name });
        } else {
            processedFiles.push({ file, previewUrl: URL.createObjectURL(file), type: 'video', name: file.name });
        }
    }
    setMediaFiles(prev => [...prev, ...processedFiles]);
  };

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
    if(mediaFiles.length === 0) {
        toast({ variant: 'destructive', title: 'No Media', description: 'Please add at least one photo.' });
        return;
    }
    
    setIsUploading(true);
    const formData = new FormData(event.currentTarget);
    const mediaUrls: string[] = [];
    
    try {
        for (const media of mediaFiles) {
            const storageRef = ref(storage, `uploads/${user.uid}/${Date.now()}_${media.name}`);
            const result = await uploadBytes(storageRef, media.file);
            const url = await getDownloadURL(result.ref);
            mediaUrls.push(url);
        }

        const finalTags = tags.map(t => ({ ...t, id: Math.random().toString(36).substring(7) }));

        const newListing = {
            userId: user.uid,
            category: formData.get("category"),
            subCategory: formData.get("subCategory"),
            brand: formData.get("brand"),
            model: formData.get("model"),
            price: Number(formData.get("price")),
            storage: formData.get("storage"),
            condition: formData.get("condition"),
            color: formData.get("color"),
            location: location.text || formData.get("location"),
            contact: formData.get("contact"),
            description: formData.get("description"),
            imageUrls: mediaUrls,
            postedAt: serverTimestamp(),
            likes: 0,
            jefisTags: finalTags
        };

        await addDocumentNonBlocking(collection(firestore, 'phoneListings'), newListing);
        toast({ title: "Listing Published with Jefis Tags!" });
        router.push('/');
    } catch (error) {
        console.error(error);
        toast({ variant: "destructive", title: "Upload Failed" });
    } finally {
        setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
      <form onSubmit={handlePublish}>
        <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
          <CardHeader className="bg-primary/5 border-b pb-8">
            <CardTitle className="text-3xl font-black italic uppercase tracking-tighter">Publish Business Post</CardTitle>
            <CardDescription>Attract customers with Jefis Tags and high-quality media.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8 p-8">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Primary Category</Label>
                <Select name="category" required onValueChange={setSelectedCategory}>
                  <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner"><SelectValue placeholder="Select category" /></SelectTrigger>
                  <SelectContent>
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
                  <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner"><SelectValue placeholder="Select sub-category" /></SelectTrigger>
                  <SelectContent>
                    {subCategoryOptions.map(opt => (
                      <SelectItem key={opt.query} value={opt.query}>{opt.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Listing Title / Brand</Label>
                <Input name="brand" placeholder="e.g. Modern Sofa" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Model / Specific Type</Label>
                <Input name="model" placeholder="e.g. L-Shaped" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Visual Media (Max 10)</Label>
              <div className="grid grid-cols-4 gap-3">
                {mediaFiles.map((m, i) => (
                    <div key={i} className="aspect-square relative rounded-2xl overflow-hidden bg-muted group shadow-md">
                        <Image src={m.previewUrl} alt="Preview" fill className="object-cover transition-transform group-hover:scale-110" />
                        <button type="button" onClick={() => setMediaFiles(prev => prev.filter((_, idx) => idx !== i))} className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                            <X className="h-3 w-3" />
                        </button>
                    </div>
                ))}
                {mediaFiles.length < 10 && (
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border-4 border-dashed border-muted flex flex-col items-center justify-center gap-2 hover:bg-muted/30 transition-colors">
                        <Upload className="h-6 w-6 text-muted-foreground" />
                        <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground">Add File</span>
                    </button>
                )}
              </div>
              <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple accept="image/*,video/*" />
            </div>

            {/* Jefis Tags Section */}
            <div className="space-y-4 pt-4 border-t border-primary/5">
                <div className="flex items-center justify-between">
                    <Label className="text-xs uppercase font-black tracking-widest text-primary flex items-center gap-2">
                        <Tag className="h-4 w-4" /> Jefis Tags (Digital Labels)
                    </Label>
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
                    {tags.length === 0 && !showTagForm && <p className="text-[10px] text-muted-foreground italic">Add Sale or Promotion labels to attract buyers.</p>}
                </div>

                {showTagForm && (
                    <div className="bg-muted/40 p-5 rounded-3xl space-y-4 animate-in slide-in-from-top-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold">Label Type</Label>
                                <Select value={newTagType} onValueChange={(v: any) => setNewTagType(v)}>
                                    <SelectTrigger className="h-10 rounded-xl bg-background"><SelectValue /></SelectTrigger>
                                    <SelectContent>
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

            <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Description / Services Offered</Label>
                <Textarea name="description" placeholder="Describe your business or product details..." className="min-h-[120px] rounded-2xl bg-muted/30 border-none shadow-inner p-4" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Price / Starting From (TZS)</Label>
                    <Input name="price" type="number" placeholder="0.00" required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
                <div className="space-y-2">
                    <Label className="text-[10px] uppercase font-black tracking-widest opacity-60 px-1">Contact WhatsApp / Phone</Label>
                    <Input name="contact" placeholder="+255..." required className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner" />
                </div>
            </div>
          </CardContent>
          <CardFooter className="p-8 bg-muted/10 border-t">
            <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Publish to Simu Ze2"}
            </Button>
          </CardFooter>
        </Card>
      </form>
    </div>
  );
}

'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useFirebase } from '@/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { 
    ArrowLeft, 
    Loader2, 
    Home, 
    Upload, 
    X, 
    Zap, 
    Wifi, 
    Wind, 
    Car, 
    Waves, 
    Calendar,
    ShieldCheck,
    Briefcase
} from 'lucide-react';
import Image from 'next/image';
import { checkFileConstraints } from '@/lib/compression';
import { countries, CURRENCIES } from '@/lib/filterConfig';
import { rentalSubCategories } from '@/lib/data';

const AMENITIES = [
    "WiFi", "Air Conditioning", "Parking", "Pool", "Gym", "Kitchen", "Private Bathroom",
    "Shared Bathroom", "TV", "Heating", "Elevator", "Security Guard", "CCTV",
    "Garden/Outdoor Space", "Pet Friendly", "Wheelchair Accessible", "Laundry Service", "Breakfast Included"
];

export default function PublishRentalPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<{ file: File; preview: string }[]>([]);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [hasFixedPrice, setHasFixedPrice] = useState(true);
  const [selectedCountryCode, setSelectedCountryCode] = useState('TZ');
  
  const { storage, user, firestore } = useFirebase();
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCountry = countries.find(c => c.code === selectedCountryCode);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    
    if (mediaFiles.length + files.length > 20) {
      toast({ variant: "destructive", title: "Too many photos", description: "Maximum 20 images allowed." });
      return;
    }

    const newFiles = Array.from(files).map(f => ({
      file: f,
      preview: URL.createObjectURL(f)
    }));
    setMediaFiles(prev => [...prev, ...newFiles]);
  };

  const handleAmenityToggle = (amenity: string) => {
    setSelectedAmenities(prev => 
      prev.includes(amenity) ? prev.filter(a => a !== amenity) : [...prev, amenity]
    );
  };

  const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return router.push("/login");
    if (mediaFiles.length < 5) return toast({ variant: "destructive", title: "Insufficient Media", description: "Please upload at least 5 photos for property listings." });

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);

    try {
      const imageUrls: string[] = [];
      for (const m of mediaFiles) {
        const storageRef = ref(storage, `listings/rentals/${user.uid}/${Date.now()}_${m.file.name}`);
        const res = await uploadBytes(storageRef, m.file);
        const url = await getDownloadURL(res.ref);
        imageUrls.push(url);
      }

      const newListing = {
        userId: user.uid,
        category: "rental",
        subCategory: formData.get("subCategory"),
        model: formData.get("propertyName"), // Mapping title to model for consistency
        description: formData.get("description"),
        roomsAvailable: Number(formData.get("roomsAvailable")),
        condition: formData.get("roomCondition"),
        roomType: formData.get("roomType"),
        roomSize: Number(formData.get("roomSize")),
        amenities: selectedAmenities,
        hasFixedPrice: hasFixedPrice,
        price: hasFixedPrice ? Number(formData.get("price")) : 0,
        currency: formData.get("currency") || "TZS",
        pricingStructure: formData.get("pricingStructure"),
        longTermDiscount: Number(formData.get("longTermDiscount")),
        priceBreakdown: formData.get("priceBreakdown"),
        availabilityType: formData.get("availabilityType"),
        availableFromDate: Timestamp.fromDate(new Date(formData.get("availableFromDate") as string || Date.now())),
        checkInTime: formData.get("checkInTime"),
        checkOutTime: formData.get("checkOutTime"),
        minimumStay: Number(formData.get("minimumStay")),
        maximumStay: Number(formData.get("maximumStay")),
        smokingAllowed: formData.get("smoking") === "yes",
        petsAllowed: formData.get("pets") === "yes",
        partiesAllowed: formData.get("parties") === "yes",
        cancellationPolicy: formData.get("cancellationPolicy"),
        houseRules: formData.get("houseRules"),
        imageUrls,
        postedAt: serverTimestamp(),
        likes: 0,
        status: "available",
        seller: {
          id: user.uid,
          displayName: user.displayName || "Landlord",
          avatarUrl: user.photoURL || "",
          verifiedStatus: false,
          country: selectedCountry?.name,
          location: formData.get("area") as string,
          contact: formData.get("contact") as string,
        }
      };

      await addDocumentNonBlocking(collection(firestore, "phoneListings"), newListing);
      toast({ title: "Property Published! 🏠✨", description: "Your rental listing is now live in the ecosystem." });
      router.push("/category/rental");
    } catch (error) {
        console.error(error);
      toast({ variant: "destructive", title: "Publish Failed" });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
      <Button variant="ghost" onClick={() => router.back()} className="mb-6 rounded-full">
        <ArrowLeft className="mr-2 h-4 w-4" /> Exit
      </Button>

      <form onSubmit={handlePublish}>
        <div className="space-y-10">
          <header className="text-center space-y-2">
            <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">List Property</h1>
            <p className="text-muted-foreground font-medium">Accommodate the community in the Jefis Ecosystem.</p>
          </header>

          {/* Section 1: Basic Info */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Home className="h-6 w-6 text-primary" />
                (1) Property Identity
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Official Name</Label>
                  <Input name="propertyName" placeholder="e.g. Blue Horizon Guest House" required maxLength={100} className="rounded-2xl h-12" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Subcategory</Label>
                  <Select name="subCategory" required>
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="Select type" /></SelectTrigger>
                    <SelectContent>
                      {Object.values(rentalSubCategories).filter(s => s.query !== '').map(s => (
                        <SelectItem key={s.query} value={s.query}>{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Property Description</Label>
                <Textarea name="description" placeholder="Mention architectural style, neighborhood highlights..." required maxLength={500} className="min-h-[120px] rounded-2xl" />
              </div>
              <div className="grid sm:grid-cols-3 gap-6">
                 <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Country</Label>
                  <Select value={selectedCountryCode} onValueChange={setSelectedCountryCode}>
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>{countries.map(c => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">City</Label>
                  <Select name="city" required>
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue placeholder="City" /></SelectTrigger>
                    <SelectContent>{selectedCountry?.cities.map(city => <SelectItem key={city.query} value={city.name}>{city.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Specific Area</Label>
                  <Input name="area" placeholder="e.g. Oysterbay" required className="rounded-2xl h-12" />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Full Physical Address</Label>
                <Input name="address" placeholder="Street, Plot number, Milestone..." required className="rounded-2xl h-12" />
              </div>
            </CardContent>
          </Card>

          {/* Section 2: Room/Space Details */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-primary" />
                (2) Structural Details
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Units Available</Label>
                  <Input name="roomsAvailable" type="number" defaultValue="1" required className="rounded-2xl h-12" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Room Type</Label>
                  <Select name="roomType" defaultValue="Private Room">
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Private Room">Private Room</SelectItem>
                      <SelectItem value="Shared Room">Shared Room</SelectItem>
                      <SelectItem value="Entire Unit">Entire Unit</SelectItem>
                      <SelectItem value="Dorm">Dorm</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Condition</Label>
                  <Select name="roomCondition" defaultValue="Excellent">
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Excellent">Excellent</SelectItem>
                      <SelectItem value="Good">Good</SelectItem>
                      <SelectItem value="Fair">Fair</SelectItem>
                      <SelectItem value="Needs Renovation">Needs Renovation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Size (SQM)</Label>
                  <Input name="roomSize" type="number" placeholder="Optional" className="rounded-2xl h-12" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 3: Amenities */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Zap className="h-6 w-6 text-primary" />
                (3) Amenities & Utilities
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {AMENITIES.map(amenity => (
                  <div key={amenity} className="flex items-center space-x-2 bg-muted/20 p-3 rounded-xl border border-transparent hover:border-primary/20 transition-all">
                    <Checkbox id={amenity} checked={selectedAmenities.includes(amenity)} onCheckedChange={() => handleAmenityToggle(amenity)} />
                    <label htmlFor={amenity} className="text-xs font-bold leading-none cursor-pointer truncate">{amenity}</label>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Section 4: Pricing */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                    <Zap className="h-6 w-6 text-primary" />
                    (4) Pricing Engine
                </CardTitle>
                <div className="flex items-center gap-2 bg-background px-4 py-2 rounded-full border shadow-sm">
                    <span className="text-[10px] font-black uppercase opacity-60">Custom Quote Mode</span>
                    <Switch checked={!hasFixedPrice} onCheckedChange={(v) => setHasFixedPrice(!v)} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
                {!hasFixedPrice ? (
                    <div className="py-10 text-center space-y-4 animate-in zoom-in-95">
                        <div className="h-20 w-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mx-auto text-primary">
                            <Briefcase className="h-10 w-10" />
                        </div>
                        <div className="space-y-1">
                            <h4 className="text-2xl font-black italic uppercase tracking-tighter">Bidding / Quotation Active</h4>
                            <p className="text-sm text-muted-foreground font-medium max-w-sm mx-auto">No price will be displayed. Interested tenants will request custom quotations directly from you.</p>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-8 animate-in slide-in-from-top-4">
                        <div className="grid sm:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Base Price</Label>
                                <Input name="price" type="number" placeholder="0.00" required className="rounded-2xl h-12 font-black text-primary" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Currency</Label>
                                <Select name="currency" defaultValue="TZS">
                                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                                    <SelectContent>{CURRENCIES.map(c => <SelectItem key={c.code} value={c.code}>{c.flag} {c.code}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Frequency</Label>
                                <Select name="pricingStructure" defaultValue="per-night">
                                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="per-night">Per Night</SelectItem>
                                        <SelectItem value="per-week">Per Week</SelectItem>
                                        <SelectItem value="per-month">Per Month</SelectItem>
                                        <SelectItem value="custom">Custom Schedule</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="grid sm:grid-cols-2 gap-6 pt-4 border-t border-dashed">
                             <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Long-term Discount (%)</Label>
                                <Input name="longTermDiscount" type="number" placeholder="e.g. 15" className="rounded-2xl h-12" />
                            </div>
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Detailed Breakdown</Label>
                                <Input name="priceBreakdown" placeholder="e.g. Night: 150K | Week: 900K" className="rounded-2xl h-12" />
                            </div>
                        </div>
                    </div>
                )}
            </CardContent>
          </Card>

          {/* Section 5: Availability */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Calendar className="h-6 w-6 text-primary" />
                (5) Availability Schedule
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Availability Type</Label>
                  <Select name="availabilityType" defaultValue="now">
                    <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="now">Available Now</SelectItem>
                      <SelectItem value="from-date">Available From Date</SelectItem>
                      <SelectItem value="seasonal">Seasonal Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Start Date (If applicable)</Label>
                  <Input name="availableFromDate" type="date" className="rounded-2xl h-12" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Minimum Stay (Days)</Label>
                  <Input name="minimumStay" type="number" defaultValue="1" className="rounded-2xl h-12" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Check-in Window</Label>
                    <Input name="checkInTime" placeholder="e.g. 2:00 PM or Flexible" className="rounded-2xl h-12" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Check-out By</Label>
                    <Input name="checkOutTime" placeholder="e.g. 10:00 AM" className="rounded-2xl h-12" />
                  </div>
              </div>
            </CardContent>
          </Card>

          {/* Section 6: House Rules */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-primary" />
                (6) House Rules & Policies
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                    <RadioOption name="smoking" label="Smoking" />
                    <RadioOption name="pets" label="Pets" />
                    <RadioOption name="parties" label="Parties/Events" />
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-40">Cancellation</Label>
                        <Select name="cancellationPolicy" defaultValue="flexible">
                            <SelectTrigger className="rounded-xl h-10"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="flexible">Flexible</SelectItem>
                                <SelectItem value="moderate">Moderate</SelectItem>
                                <SelectItem value="strict">Strict</SelectItem>
                                <SelectItem value="non-refundable">Non-refundable</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
               </div>
               <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Specific Rules (Optional)</Label>
                <Textarea name="houseRules" placeholder="No loud music after 10PM, Keep pool area clean etc." maxLength={300} className="min-h-[100px] rounded-2xl" />
              </div>
            </CardContent>
          </Card>

          {/* Section 7: Media */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden border-2 border-dashed">
            <CardHeader className="p-8">
                <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                    <Upload className="h-6 w-6 text-primary" />
                    (7) Visual Media
                </CardTitle>
                <CardDescription>Property listings require 5-20 high-quality images.</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                    {mediaFiles.map((m, i) => (
                        <div key={i} className="aspect-square relative rounded-2xl overflow-hidden border bg-muted shadow-sm group">
                            <Image src={m.preview} alt="Preview" fill className="object-cover" />
                            <button type="button" className="absolute top-1 right-1 h-6 w-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100" onClick={() => setMediaFiles(prev => prev.filter((_, idx) => idx !== i))}>
                                <X className="h-3 w-3" />
                            </button>
                        </div>
                    ))}
                    {mediaFiles.length < 20 && (
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="aspect-square rounded-2xl border-4 border-dashed flex flex-col items-center justify-center hover:bg-muted/30 transition-colors">
                            <Plus className="h-6 w-6 text-muted-foreground" />
                            <span className="text-[8px] font-black uppercase tracking-widest text-muted-foreground mt-1">Add Photo</span>
                        </button>
                    )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" multiple />
            </CardContent>
          </Card>

          {/* Section 8: Contact */}
          <Card className="rounded-[2.5rem] shadow-xl overflow-hidden">
            <CardHeader className="bg-muted/30 border-b p-8">
              <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Briefcase className="h-6 w-6 text-primary" />
                (8) Contact & Verification
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-6">
                <div className="grid sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Contact Number</Label>
                        <Input name="contact" defaultValue={user?.phoneNumber || ""} placeholder="+255..." required className="rounded-2xl h-12 font-bold" />
                    </div>
                    <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Preferred Protocol</Label>
                        <Select name="contactMethod" defaultValue="phone">
                            <SelectTrigger className="rounded-2xl h-12"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="phone">Phone Call</SelectItem>
                                <SelectItem value="whatsapp">WhatsApp</SelectItem>
                                <SelectItem value="email">Email Service</SelectItem>
                                <SelectItem value="message">In-app Messaging</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 gap-6">
            <Button variant="outline" className="h-16 rounded-[2rem] text-lg font-black italic uppercase tracking-widest border-2">Save as Draft</Button>
            <Button className="h-16 rounded-[2rem] text-lg font-black italic uppercase tracking-widest shadow-2xl shadow-primary/20" type="submit" disabled={isUploading}>
              {isUploading ? <Loader2 className="animate-spin mr-2" /> : "Deploy Property Listing"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}

function RadioOption({ name, label }: { name: string, label: string }) {
    return (
        <div className="space-y-3">
            <Label className="text-[10px] font-black uppercase tracking-widest opacity-40 ml-1">{label} Allowed?</Label>
            <RadioGroup name={name} defaultValue="no" className="flex gap-4">
                <div className="flex items-center space-x-1.5">
                    <RadioGroupItem value="yes" id={`${name}-y`} />
                    <Label htmlFor={`${name}-y`} className="text-xs font-bold">Yes</Label>
                </div>
                <div className="flex items-center space-x-1.5">
                    <RadioGroupItem value="no" id={`${name}-n`} />
                    <Label htmlFor={`${name}-n`} className="text-xs font-bold">No</Label>
                </div>
            </RadioGroup>
        </div>
    )
}


'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Trash2, Send, Loader2, FileText, CheckCircle2, User, Phone, Mail, Clock } from 'lucide-react';
import { useFirebase, addDocumentNonBlocking, useCollection, useMemoFirebase } from '@/firebase';
import { collection, serverTimestamp, query, where, Timestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

interface RFQItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  description: string;
  estimatedBudget?: number;
}

interface RFQRequestModalProps {
  product: any;
  children: React.ReactNode;
}

export function RFQRequestModal({ product, children }: RFQRequestModalProps) {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [items, setItems] = useState<RFQItem[]>([
    { id: Math.random().toString(36).substring(7), name: `${product.brand} ${product.model}`, quantity: 1, unit: 'piece', description: '' }
  ]);

  const [contactInfo, setContactInfo] = useState({
    name: user?.displayName || '',
    phone: '',
    email: user?.email || ''
  });

  const [details, setDetails] = useState({
    message: '',
    priority: 'normal' as const,
    deadline: ''
  });

  const [selectedListingIds, setSelectedListingIds] = useState<string[]>([]);

  // Fetch user's own listings to attach
  const myListingsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(collection(firestore, 'phoneListings'), where('userId', '==', user.uid));
  }, [user, firestore]);

  const { data: myListings } = useCollection(myListingsQuery);

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(36).substring(7), name: '', quantity: 1, unit: 'piece', description: '' }]);
  };

  const removeItem = (id: string) => {
    if (items.length > 1) setItems(items.filter(i => i.id !== id));
  };

  const updateItem = (id: string, field: keyof RFQItem, value: any) => {
    setItems(items.map(i => i.id === id ? { ...i, [field]: value } : i));
  };

  const toggleListingSelection = (id: string) => {
    setSelectedListingIds(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSend = async () => {
    if (!user || !firestore) return;
    if (items.some(i => !i.name || !i.quantity)) {
      toast({ variant: 'destructive', title: "Validation Error", description: "All items must have a name and quantity." });
      return;
    }

    setIsLoading(true);

    try {
      const rfqData = {
        requesterId: user.uid,
        requesterName: contactInfo.name,
        requesterPhone: contactInfo.phone,
        requesterEmail: contactInfo.email,
        posterListingId: product.id,
        posterId: product.userId || product.seller?.id,
        posterName: product.seller?.displayName,
        itemsRequested: items,
        requestMessage: details.message,
        priority: details.priority,
        deadline: details.deadline ? Timestamp.fromDate(new Date(details.deadline)) : null,
        relatedListingIds: selectedListingIds,
        createdAt: serverTimestamp(),
        status: 'pending'
      };

      await addDocumentNonBlocking(collection(firestore, 'quotationRequests'), rfqData);

      // System Message to Seller
      const chatCol = collection(firestore, 'chats');
      // Simplified: Just add a notification document or logic here
      // Real implementation would find or create a chat thread

      toast({ title: "Request Sent! 🚀", description: "The seller will reply with a quotation soon." });
      setIsOpen(false);
    } catch (e) {
      toast({ variant: 'destructive', title: "Submission Failed" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden rounded-[2.5rem] border-none shadow-2xl">
        <div className="bg-primary p-8 text-white">
          <DialogHeader>
            <div className="flex items-center gap-3">
               <div className="h-12 w-12 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
                 <FileText className="h-6 w-6" />
               </div>
               <div>
                  <DialogTitle className="text-3xl font-black italic uppercase tracking-tighter">Send Quotation Request</DialogTitle>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Target: {product.seller?.displayName}</p>
               </div>
            </div>
          </DialogHeader>
        </div>

        <ScrollArea className="flex-1 overflow-y-auto">
          <div className="p-8 space-y-10">
            {/* Items Section */}
            <section className="space-y-6">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-sm font-black uppercase tracking-widest text-primary">Requested Items & Services</h3>
                <Button variant="ghost" size="sm" onClick={addItem} className="h-8 rounded-full gap-1 text-primary hover:bg-primary/5">
                  <Plus className="h-3 w-3" /> Add Item
                </Button>
              </div>
              
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <Card key={item.id} className="rounded-2xl border-dashed bg-muted/20 relative">
                    <CardContent className="p-5 space-y-4">
                      <div className="grid grid-cols-12 gap-3">
                        <div className="col-span-12 sm:col-span-6 space-y-1.5">
                          <Label className="text-[9px] font-black uppercase opacity-40">Item Name</Label>
                          <Input value={item.name} onChange={e => updateItem(item.id, 'name', e.target.value)} placeholder="e.g. Bulk iPhone Cable" className="h-10 rounded-xl" />
                        </div>
                        <div className="col-span-6 sm:col-span-3 space-y-1.5">
                          <Label className="text-[9px] font-black uppercase opacity-40">Qty</Label>
                          <Input type="number" value={item.quantity} onChange={e => updateItem(item.id, 'quantity', Number(e.target.value))} className="h-10 rounded-xl" />
                        </div>
                        <div className="col-span-6 sm:col-span-3 space-y-1.5">
                          <Label className="text-[9px] font-black uppercase opacity-40">Unit</Label>
                          <Select value={item.unit} onValueChange={v => updateItem(item.id, 'unit', v)}>
                            <SelectTrigger className="h-10 rounded-xl"><SelectValue /></SelectTrigger>
                            <SelectContent>
                              {["piece", "kg", "ton", "m3", "sqm", "liter", "hour", "day"].map(u => (
                                <SelectItem key={u} value={u}>{u}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-[9px] font-black uppercase opacity-40">Description (Optional)</Label>
                        <Input value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)} placeholder="Specs, colors, delivery requirements..." className="h-10 rounded-xl" />
                      </div>
                      {items.length > 1 && (
                        <button onClick={() => removeItem(item.id)} className="absolute top-2 right-2 text-destructive opacity-30 hover:opacity-100 transition-opacity">
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            {/* Contact & Meta Section */}
            <div className="grid md:grid-cols-2 gap-8 border-t pt-8">
              <section className="space-y-6">
                 <h3 className="text-sm font-black uppercase tracking-widest text-primary">Your Identity</h3>
                 <div className="space-y-4">
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input value={contactInfo.name} onChange={e => setContactInfo({...contactInfo, name: e.target.value})} placeholder="Full Name" className="pl-10 h-11 rounded-xl" />
                    </div>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input value={contactInfo.phone} onChange={e => setContactInfo({...contactInfo, phone: e.target.value})} placeholder="Phone Number" className="pl-10 h-11 rounded-xl" />
                    </div>
                 </div>
              </section>

              <section className="space-y-6">
                 <h3 className="text-sm font-black uppercase tracking-widest text-primary">Priority & Time</h3>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-[9px] font-black uppercase opacity-40">Priority</Label>
                      <Select value={details.priority} onValueChange={(v: any) => setDetails({...details, priority: v})}>
                        <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="normal">Normal</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                          <SelectItem value="urgent">Urgent</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[9px] font-black uppercase opacity-40">Needed By</Label>
                      <div className="relative">
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input type="date" value={details.deadline} onChange={e => setDetails({...details, deadline: e.target.value})} className="pl-10 h-11 rounded-xl" />
                      </div>
                    </div>
                 </div>
              </section>
            </div>

            <section className="space-y-4">
                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Additional Message</Label>
                <Textarea value={details.message} onChange={e => setDetails({...details, message: e.target.value})} placeholder="Describe your full vision or complex requirements..." className="min-h-[100px] rounded-2xl" />
            </section>

            {/* Related Listings Section */}
            {myListings && myListings.length > 0 && (
              <section className="space-y-4 pt-8 border-t">
                <h3 className="text-sm font-black uppercase tracking-widest text-primary flex items-center gap-2">
                  <Zap className="h-4 w-4" /> Attach My Business Listings
                </h3>
                <p className="text-xs text-muted-foreground italic">"Attaching your related listings helps the seller understand your business context."</p>
                <div className="flex gap-4 overflow-x-auto pb-4">
                  {myListings.map((l: any) => (
                    <button 
                      key={l.id} 
                      onClick={() => toggleListingSelection(l.id)}
                      className={cn(
                        "relative flex-shrink-0 w-32 h-32 rounded-2xl border-4 transition-all overflow-hidden bg-muted group",
                        selectedListingIds.includes(l.id) ? "border-primary shadow-lg scale-105" : "border-transparent opacity-60"
                      )}
                    >
                      <Image src={l.imageUrls?.[0] || PLACEHOLDER_IMAGE} alt={l.model} fill className="object-cover" />
                      {selectedListingIds.includes(l.id) && (
                        <div className="absolute top-1 right-1 bg-primary text-white rounded-full p-0.5">
                          <CheckCircle2 className="h-4 w-4" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className="p-8 border-t bg-muted/10">
          <Button variant="ghost" onClick={() => setIsOpen(false)} className="rounded-xl uppercase font-black tracking-tighter">Cancel</Button>
          <Button onClick={handleSend} disabled={isLoading} className="rounded-xl h-14 px-10 font-black uppercase italic tracking-widest shadow-xl bg-primary gap-2">
            {isLoading ? <Loader2 className="animate-spin" /> : <><Send className="h-5 w-5" /> Send Quotation Request</>}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

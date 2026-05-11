
'use client';

import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Zap, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

export type OfferData = {
    active: boolean;
    discountType: 'percent' | 'fixed';
    discountValue: number;
    endDate: string;
    reason: string;
    criteria: string;
};

interface OfferPublishSectionProps {
    onOfferChange: (offer: OfferData | null) => void;
}

export function OfferPublishSection({ onOfferChange }: OfferPublishSectionProps) {
    const [offer, setOffer] = useState<OfferData>({
        active: false,
        discountType: 'percent',
        discountValue: 0,
        endDate: '',
        reason: 'Flash Sale',
        criteria: ''
    });

    const updateOffer = (updates: Partial<OfferData>) => {
        const newOffer = { ...offer, ...updates };
        setOffer(newOffer);
        onOfferChange(newOffer.active ? newOffer : null);
    };

    return (
        <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="offer" className="border-none">
                <AccordionTrigger className="flex items-center gap-2 py-4 px-4 bg-primary/5 rounded-2xl hover:no-underline transition-all group">
                    <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                            <Zap className="h-4 w-4 fill-current" />
                        </div>
                        <div className="text-left">
                            <p className="text-sm font-black italic uppercase tracking-tighter">Promotional Offer (Optional)</p>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Attract buyers with a timed discount</p>
                        </div>
                    </div>
                </AccordionTrigger>
                <AccordionContent className="p-6 space-y-6 pt-6">
                    <div className="flex items-center space-x-2 bg-muted/40 p-3 rounded-xl border border-dashed">
                        <Checkbox 
                            id="offer-active" 
                            checked={offer.active} 
                            onCheckedChange={(v) => updateOffer({ active: !!v })} 
                        />
                        <label htmlFor="offer-active" className="text-xs font-black uppercase tracking-widest cursor-pointer">
                            Enable Offer for this listing
                        </label>
                    </div>

                    {offer.active && (
                        <div className="space-y-6 animate-in slide-in-from-top-4 duration-300">
                            <div className="space-y-3">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Discount Type</Label>
                                <RadioGroup 
                                    defaultValue="percent" 
                                    onValueChange={(v: any) => updateOffer({ discountType: v })}
                                    className="flex gap-6"
                                >
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="percent" id="ot-percent" />
                                        <Label htmlFor="ot-percent" className="font-bold">Percentage %</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="fixed" id="ot-fixed" />
                                        <Label htmlFor="ot-fixed" className="font-bold">Fixed Amount</Label>
                                    </div>
                                </RadioGroup>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Discount Value</Label>
                                    <div className="relative">
                                        <Input 
                                            type="number" 
                                            placeholder="0" 
                                            className="h-11 rounded-xl pr-10"
                                            value={offer.discountValue || ''}
                                            onChange={(e) => updateOffer({ discountValue: Number(e.target.value) })}
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 font-black text-muted-foreground">
                                            {offer.discountType === 'percent' ? '%' : ''}
                                        </span>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Valid Until</Label>
                                    <div className="relative">
                                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input 
                                            type="datetime-local" 
                                            className="h-11 rounded-xl pl-11"
                                            value={offer.endDate}
                                            onChange={(e) => updateOffer({ endDate: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Offer Reason</Label>
                                <Select 
                                    value={offer.reason} 
                                    onValueChange={(v) => updateOffer({ reason: v })}
                                >
                                    <SelectTrigger className="h-11 rounded-xl"><SelectValue /></SelectTrigger>
                                    <SelectContent>
                                        {["Flash Sale", "Seasonal", "Clearance", "Bundle Deal", "New Seller", "Custom"].map(r => (
                                            <SelectItem key={r} value={r}>{r}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60">Criteria (Optional)</Label>
                                <Textarea 
                                    placeholder="e.g. Buy 2 get 10% off, First 10 buyers..." 
                                    maxLength={150}
                                    className="rounded-xl min-h-[80px]"
                                    value={offer.criteria}
                                    onChange={(e) => updateOffer({ criteria: e.target.value })}
                                />
                                <p className="text-[9px] text-right font-bold opacity-30">{offer.criteria.length}/150</p>
                            </div>
                        </div>
                    )}
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    );
}

"use client";

import React, { useState, useEffect } from 'react';
import { useFirebase, useCollection } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { 
  ToggleRight, 
  Gamepad2, 
  Video, 
  ShoppingBag, 
  Zap, 
  MessageSquare, 
  Smartphone,
  Save,
  Loader2,
  Info,
  ShieldAlert
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/**
 * @fileOverview Remote configuration for app features.
 */
const FEATURE_LIST = [
  { id: 'marketplace', label: 'Marketplace', icon: ShoppingBag, desc: 'Central commerce listings and search.' },
  { id: 'reels', label: 'Immersive Reels', icon: Video, desc: 'Vertical video delivery engine.' },
  { id: 'gaming', label: 'Gaming Zone', icon: Gamepad2, desc: 'Synchronous multiplayer games.' },
  { id: 'discussions', label: 'Global Chatrooms', icon: MessageSquare, desc: '72-hour community topics.' },
  { id: 'lifestyle', label: 'Lifestyle Suite', icon: Zap, desc: 'Scheduler, budget, and notes sync.' },
  { id: 'estel_ai', label: 'Estel Assistant', icon: Smartphone, desc: 'Genkit AI support and SQL search.' },
];

export default function FeatureTogglesPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [toggles, setToggles] = useState<Record<string, boolean>>({});

  const { data: configDocs } = useCollection(collection(firestore!, 'config', 'features', 'registry'));

  useEffect(() => {
    if (configDocs) {
      const state: Record<string, boolean> = {};
      configDocs.forEach((d: any) => {
        state[d.id] = d.enabled;
      });
      setToggles(state);
      setLoading(false);
    }
  }, [configDocs]);

  const handleToggle = async (id: string, current: boolean) => {
    if (!firestore) return;
    const nextVal = !current;
    setToggles(prev => ({ ...prev, [id]: nextVal }));

    try {
      const featureRef = doc(firestore, 'config', 'features', 'registry', id);
      await setDoc(featureRef, { enabled: nextVal, updatedAt: new Date() }, { merge: true });
      toast({ title: `${id.replace('_', ' ').toUpperCase()} Updated`, description: `Feature is now ${nextVal ? 'active' : 'disabled'}.` });
    } catch (e) {
      toast({ variant: 'destructive', title: "Update Failed" });
      setToggles(prev => ({ ...prev, [id]: current }));
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Feature Toggles</h1>
          <p className="text-muted-foreground font-medium">Remote control for platform components.</p>
        </div>
        <div className="bg-primary/10 text-primary px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
           <Zap className="h-4 w-4 animate-pulse" /> Live Deployment Sync
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {FEATURE_LIST.map((feature) => (
          <Card key={feature.id} className={cn(
            "rounded-[2.5rem] border-2 transition-all hover:shadow-xl",
            toggles[feature.id] ? "border-primary/10 bg-card" : "border-muted/30 bg-muted/20 opacity-60"
          )}>
            <CardHeader className="p-8 pb-4">
              <div className="flex justify-between items-start">
                <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", toggles[feature.id] ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
                  <feature.icon className="h-6 w-6" />
                </div>
                <Switch 
                  checked={toggles[feature.id] || false} 
                  onCheckedChange={() => handleToggle(feature.id, toggles[feature.id])} 
                  className="data-[state=checked]:bg-primary"
                />
              </div>
              <CardTitle className="mt-4 text-xl font-black italic uppercase tracking-tighter">{feature.label}</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">"{feature.desc}"</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-indigo-950 text-white border-none rounded-[2.5rem] p-10 overflow-hidden relative">
        <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12"><Info className="h-48 w-48" /></div>
        <div className="relative z-10 max-w-lg space-y-6">
          <div className="flex items-center gap-3">
             <ShieldAlert className="h-8 w-8 text-indigo-400" />
             <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Operational Safety</h3>
          </div>
          <p className="text-indigo-100/80 leading-relaxed font-medium">
            Feature toggles allow you to cut off platform components instantly in case of a critical bug or security breach. Disabling a feature will render its routes inaccessible to all users except Admins.
          </p>
          <div className="flex gap-3">
             <div className="bg-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Global Lock: Disengaged</div>
             <div className="bg-white/10 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest">Audit Mode: Active</div>
          </div>
        </div>
      </Card>
    </div>
  );
}

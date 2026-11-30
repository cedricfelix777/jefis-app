"use client";

import React, { useState, useMemo } from 'react';
import { useFirebase, useCollection, addDocumentNonBlocking } from '@/firebase';
import { collection, query, orderBy, serverTimestamp, deleteDoc, doc, limit } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  Megaphone, 
  Send, 
  History, 
  Trash2, 
  Loader2, 
  Zap, 
  Bell, 
  Sparkles,
  Calendar
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

/**
 * @fileOverview Broadcast system for ecosystem announcements.
 * Hardened with production limit(50) on history retrieval.
 */
export default function AnnouncementsPage() {
  const { firestore, user } = useFirebase() || {};
  const { toast } = useToast();
  const [isSending, setIsSending] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', priority: 'normal' });

  const announcementsQuery = useMemo(() => {
    if (!firestore) return null;
    return query(
        collection(firestore, 'announcements'), 
        orderBy('createdAt', 'desc'),
        limit(50)
    );
  }, [firestore]);

  const { data: history, isLoading } = useCollection(announcementsQuery);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.content || !firestore) return;

    setIsSending(true);
    try {
      await addDocumentNonBlocking(collection(firestore, 'announcements'), {
        ...formData,
        senderId: user?.uid,
        senderName: user?.displayName || 'Jefis Admin',
        createdAt: serverTimestamp(),
      });
      toast({ title: "Broadcast Sent! 📢", description: "All users will see this in their ticker." });
      setFormData({ title: '', content: '', priority: 'normal' });
    } catch (e) {
      toast({ variant: 'destructive', title: "Broadcast Failed" });
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'announcements', id));
      toast({ title: "Announcement Removed" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Delete Failed" });
    }
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-500">
      <header>
        <h1 className="text-5xl font-black italic uppercase tracking-tighter text-primary">Announcements</h1>
        <p className="text-muted-foreground font-medium">Broadcast alerts and news to the entire community.</p>
      </header>

      <div className="grid lg:grid-cols-5 gap-10">
        {/* Creator Side */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
            <CardHeader className="bg-primary/5 p-8 border-b">
               <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                 <Send className="h-6 w-6 text-primary" />
                 Draft Message
               </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSend} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Headline</Label>
                  <Input 
                    value={formData.title} 
                    onChange={e => setFormData({...formData, title: e.target.value})} 
                    placeholder="Capture attention..." 
                    className="h-12 rounded-xl" 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Message Content</Label>
                  <Textarea 
                    value={formData.content} 
                    onChange={e => setFormData({...formData, content: e.target.value})} 
                    placeholder="Details for the community..." 
                    className="min-h-[150px] rounded-xl" 
                    required 
                  />
                </div>
                <div className="space-y-3">
                  <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Broadcast Priority</Label>
                  <div className="flex gap-2 p-1 bg-muted rounded-xl">
                    {['normal', 'urgent', 'event'].map(p => (
                      <button 
                        key={p} 
                        type="button"
                        onClick={() => setFormData({...formData, priority: p})}
                        className={cn(
                          "flex-1 h-9 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                          formData.priority === p ? "bg-background text-primary shadow-sm" : "text-muted-foreground opacity-60"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
                <Button className="w-full h-14 rounded-2xl text-lg font-black italic uppercase tracking-widest shadow-xl shadow-primary/20" disabled={isSending}>
                  {isSending ? <Loader2 className="animate-spin mr-2" /> : <><Megaphone className="mr-2 h-5 w-5" /> Deploy Broadcast</>}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="bg-primary text-white border-none rounded-[2rem] p-8 shadow-2xl">
            <CardContent className="p-0 space-y-4">
               <div className="flex items-center gap-3">
                  <Zap className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                  <h4 className="text-xl font-black italic uppercase tracking-tighter">Ticker Sync</h4>
               </div>
               <p className="text-xs leading-relaxed font-medium italic opacity-90">
                 &quot;Urgent broadcasts are prioritized in the Ticker Tape on the Home Hub and Socialize feeds. Normal news follows in chronological rotation.&quot;
               </p>
               <div className="pt-2 flex items-center gap-2">
                 <Sparkles className="h-4 w-4 animate-pulse" />
                 <span className="text-[9px] font-black uppercase tracking-widest">Global Broadcast Active</span>
               </div>
            </CardContent>
          </Card>
        </div>

        {/* History Side */}
        <div className="lg:col-span-3 space-y-6">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
                <History className="h-4 w-4" /> Broadcast History
              </h3>
              <span className="text-[10px] font-black text-primary uppercase">{history?.length || 0} Entries</span>
           </div>

           <ScrollArea className="h-[calc(100vh-20rem)] rounded-[2.5rem] border-2 border-dashed bg-muted/10">
              <div className="p-6 space-y-4">
                {isLoading ? (
                  <div className="py-20 flex justify-center"><Loader2 className="animate-spin text-primary opacity-20" /></div>
                ) : history?.map((item: any) => (
                  <Card key={item.id} className="rounded-3xl border-none shadow-lg overflow-hidden hover:-translate-y-1 transition-transform group">
                    <div className={cn(
                      "h-1 w-full",
                      item.priority === 'urgent' ? "bg-red-500" : item.priority === 'event' ? "bg-amber-500" : "bg-primary"
                    )} />
                    <CardHeader className="p-6 pb-2 flex flex-row items-start justify-between">
                       <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg font-bold">{item.title}</CardTitle>
                            <span className={cn(
                              "text-[8px] px-2 py-0.5 rounded font-black uppercase",
                              item.priority === 'urgent' ? "bg-red-100 text-red-600" : item.priority === 'event' ? "bg-amber-100 text-amber-600" : "bg-blue-100 text-blue-600"
                            )}>{item.priority}</span>
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-black uppercase opacity-30 tracking-widest">
                            <Calendar className="h-3 w-3" /> {format(item.createdAt?.toDate() || new Date(), 'PPP')}
                          </div>
                       </div>
                       <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(item.id)}>
                         <Trash2 className="h-4 w-4" />
                       </Button>
                    </CardHeader>
                    <CardContent className="p-6 pt-2">
                       <p className="text-sm text-muted-foreground font-medium italic">&quot;{item.content}&quot;</p>
                    </CardContent>
                  </Card>
                ))}
                {(!history || history.length === 0) && (
                   <div className="py-32 text-center opacity-20 italic font-medium flex flex-col items-center gap-4">
                      <Bell className="h-12 w-12" />
                      No broadcasts recorded.
                   </div>
                )}
              </div>
           </ScrollArea>
        </div>
      </div>
    </div>
  );
}

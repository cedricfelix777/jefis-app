"use client";

import React, { useState } from 'react';
import { useFirebase } from '@/firebase';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Users, UserPlus, Shield, Trash2, Key, Check, Copy, User } from 'lucide-react';
import { BusinessGroup, TeamMember, UserRole } from '@/lib/types/business-progress';
import { useToast } from '@/hooks/use-toast';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { safeCopyToClipboard } from '@/lib/utils/clipboard';

export function CollaborationManager({ group }: { group: BusinessGroup }) {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [newInvite, setNewInvite] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const generateCode = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setNewInvite(code);
    setIsCopied(false);
  };

  const handleCopy = async () => {
    const success = await safeCopyToClipboard(newInvite);
    if (success) {
      setIsCopied(true);
      toast({ title: "Code Copied ✨" });
    } else {
      toast({ variant: 'destructive', title: "Copy Failed" });
    }
  };

  const removeMember = async (member: TeamMember) => {
    if (user?.uid !== group.adminId) {
        toast({ variant: 'destructive', title: "Unauthorized", description: "Only Admins can remove members." });
        return;
    }
    const groupRef = doc(firestore!, 'business_groups', group.id);
    await updateDoc(groupRef, {
      teamMembers: arrayRemove(member)
    });
    toast({ title: "Member Removed" });
  };

  const updateRole = async (memberId: string, newRole: UserRole) => {
    const groupRef = doc(firestore!, 'business_groups', group.id);
    const updatedMembers = group.teamMembers.map(m => 
      m.id === memberId ? { ...m, role: newRole } : m
    );
    await updateDoc(groupRef, { teamMembers: updatedMembers });
    toast({ title: "Role Updated" });
  };

  return (
    <div className="grid lg:grid-cols-5 gap-10">
      <div className="lg:col-span-2 space-y-6">
        <Card className="rounded-[2.5rem] border-none shadow-2xl bg-card overflow-hidden">
          <CardHeader className="bg-indigo-600 text-white p-8">
            <CardTitle className="text-2xl font-black italic uppercase tracking-tighter flex items-center gap-3">
              <UserPlus className="h-6 w-6" />
              Onboard Team
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            <p className="text-xs font-bold text-muted-foreground uppercase leading-relaxed">Generate a one-time deployment code for your collaborators.</p>
            <div className="space-y-4">
              <div className="h-20 bg-muted/50 rounded-2xl border-2 border-dashed flex items-center justify-center text-3xl font-mono font-black tracking-widest">
                {newInvite || '------'}
              </div>
              <div className="flex gap-2">
                <Button className="flex-1 rounded-xl h-12" onClick={generateCode}>Generate Code</Button>
                <Button variant="outline" className="h-12 w-12 rounded-xl" disabled={!newInvite} onClick={handleCopy}>
                  {isCopied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-3 space-y-6">
        <div className="flex items-center justify-between px-2">
           <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-2">
             <Users className="h-4 w-4" /> Active Workforce
           </h3>
           <span className="text-[10px] font-black text-indigo-600 uppercase">{group.teamMembers.length + 1} Seats Filled</span>
        </div>

        <div className="space-y-3">
          {/* Admin Row */}
          <Card className="rounded-3xl border-none shadow-lg bg-indigo-50/30">
            <CardContent className="p-4 flex items-center justify-between">
               <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                    <AvatarFallback className="bg-indigo-600 text-white text-[10px] font-black uppercase italic">AD</AvatarFallback>
                  </Avatar>
                  <div>
                     <p className="text-sm font-bold">Primary Administrator</p>
                     <span className="text-[8px] font-black uppercase bg-indigo-600 text-white px-2 py-0.5 rounded-full">Owner</span>
                  </div>
               </div>
               <Shield className="h-4 w-4 text-indigo-600" />
            </CardContent>
          </Card>

          {/* Members */}
          {group.teamMembers.map((member) => (
            <Card key={member.id} className="rounded-3xl border-none shadow-md hover:shadow-lg transition-all group">
              <CardContent className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Avatar className="h-10 w-10 border shadow-sm">
                    <AvatarFallback className="text-[10px] font-black">{member.name[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold">{member.name}</p>
                    <Select value={member.role} onValueChange={(v: any) => updateRole(member.id, v)}>
                        <SelectTrigger className="h-6 text-[8px] font-black uppercase bg-muted border-none w-20 px-2 rounded-full">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                            <SelectItem value="editor">Editor</SelectItem>
                            <SelectItem value="viewer">Viewer</SelectItem>
                        </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => removeMember(member)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
          
          {group.teamMembers.length === 0 && (
            <div className="py-20 text-center bg-muted/20 rounded-[3rem] border-2 border-dashed">
                <User className="h-10 w-10 mx-auto opacity-10 mb-2" />
                <p className="text-xs font-bold text-muted-foreground uppercase opacity-40">Solo Operations Active</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Folder, FileText, PlusCircle, Trash2, BookOpen, Loader2, Zap } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc, orderBy, query, serverTimestamp, Timestamp, where } from 'firebase/firestore';
import { useLifeSyncStore } from '@/lib/store';
import { ScrollArea } from '@/components/ui/scroll-area';

type Note = {
  id: string;
  title: string;
  content: string;
  folderId: string;
  lastModified: Timestamp;
};

type NoteFolder = {
  id: string;
  name: string;
};

const BIBLE_STUDY_FOLDER_ID = 'bible-study-notes';
const BIBLE_STUDY_FOLDER_NAME = 'Bible Study Notes';

/**
 * @fileOverview Optimized Notes Page.
 * Uses atomic selectors to prevent over-broadcasting from the LifeSync store.
 */
export default function NotesPage() {
  const firebase = useFirebase();
  const { toast } = useToast();
  
  // Atomic State Selectors: Prevent re-renders on unrelated LifeSync changes
  const noteFromTask = useLifeSyncStore(state => state.noteFromTask);
  const setNoteFromTask = useLifeSyncStore(state => state.setNoteFromTask);

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const user = firebase?.user;
  const firestore = firebase?.firestore;

  const foldersCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'noteFolders');
  }, [firestore, user]);

  const notesCollectionRef = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return collection(firestore, 'users', user.uid, 'notes');
  }, [firestore, user]);

  const regularFoldersQuery = useMemoFirebase(() => {
    if (!foldersCollectionRef) return null;
    return query(foldersCollectionRef, where('name', '!=', BIBLE_STUDY_FOLDER_NAME), orderBy('name'));
  }, [foldersCollectionRef]);

  const { data: regularFolders, isLoading: foldersLoading } = useCollection<NoteFolder>(regularFoldersQuery);

  const allNotesQuery = useMemoFirebase(() => {
    if (!notesCollectionRef) return null;
    return query(notesCollectionRef, orderBy('lastModified', 'desc'));
  }, [notesCollectionRef]);

  const { data: allNotes, isLoading: notesLoading } = useCollection<Note>(allNotesQuery);

  const bibleStudyFolder = useMemo<NoteFolder>(() => ({ id: BIBLE_STUDY_FOLDER_ID, name: BIBLE_STUDY_FOLDER_NAME }), []);

  useEffect(() => {
    const createNoteFromTask = async () => {
      if (noteFromTask && !foldersLoading && !notesLoading && user && notesCollectionRef) {
        const { title, folderId, content } = noteFromTask;
        let targetFolderId = folderId;
        if (!targetFolderId) {
          if (regularFolders && regularFolders.length > 0) {
            targetFolderId = regularFolders[0].id;
          } else {
            targetFolderId = BIBLE_STUDY_FOLDER_ID;
          }
        }
        const newNote = {
          title: title,
          content: content,
          folderId: targetFolderId,
          lastModified: serverTimestamp(),
          userId: user.uid
        };
        const docRef = await addDocumentNonBlocking(notesCollectionRef, newNote);
        if (docRef) {
          setSelectedFolderId(targetFolderId);
          setSelectedNote({ ...newNote, id: docRef.id, lastModified: Timestamp.now() });
          toast({ title: "Note Drafted!", description: `A draft for "${title}" has been created.` });
        }
        setNoteFromTask(null);
      }
    };
    createNoteFromTask();
  }, [noteFromTask, foldersLoading, notesLoading, user, notesCollectionRef, regularFolders, setNoteFromTask, toast]);

  useEffect(() => {
    if (!selectedFolderId && regularFolders && regularFolders.length > 0) {
      setSelectedFolderId(regularFolders[0].id);
    } else if (!selectedFolderId && regularFolders && regularFolders.length === 0) {
      setSelectedFolderId(BIBLE_STUDY_FOLDER_ID);
    }
  }, [regularFolders, selectedFolderId]);

  const notesInSelectedFolder = useMemo(() => {
    if (!selectedFolderId || !allNotes) return [];
    return allNotes.filter(n => n.folderId === selectedFolderId);
  }, [allNotes, selectedFolderId]);

  const handleCreateFolder = () => {
    if (!newFolderName.trim() || !foldersCollectionRef) {
      toast({ variant: 'destructive', title: 'Folder name cannot be empty.' });
      return;
    }
    if (newFolderName.trim() === BIBLE_STUDY_FOLDER_NAME) {
      toast({ variant: 'destructive', title: 'Reserved Name', description: `"${BIBLE_STUDY_FOLDER_NAME}" is a special folder.` });
      return;
    }
    addDocumentNonBlocking(foldersCollectionRef, { name: newFolderName, userId: user?.uid });
    setNewFolderName('');
    setIsFolderDialogOpen(false);
    toast({ title: `Folder "${newFolderName}" created!` });
  };

  const handleCreateNote = async () => {
    if (!selectedFolderId || !notesCollectionRef) return;
    const newNote = {
      title: 'New Note',
      content: '',
      folderId: selectedFolderId,
      lastModified: serverTimestamp(),
      userId: user?.uid
    };
    const docRef = await addDocumentNonBlocking(notesCollectionRef, newNote);
    if (docRef) {
      setSelectedNote({ ...newNote, id: docRef.id, lastModified: Timestamp.now() });
    }
  };

  const handleUpdateNote = (field: 'title' | 'content', value: string) => {
    if (!selectedNote || !notesCollectionRef) return;
    const updatedNote = { ...selectedNote, [field]: value, lastModified: Timestamp.now() };
    setSelectedNote(updatedNote);
    const docRef = doc(notesCollectionRef, selectedNote.id);
    updateDocumentNonBlocking(docRef, { [field]: value, lastModified: serverTimestamp() });
  };

  const handleDeleteNote = (noteId: string) => {
    if (!notesCollectionRef) return;
    const docRef = doc(notesCollectionRef, noteId);
    deleteDocumentNonBlocking(docRef);
    if (selectedNote?.id === noteId) setSelectedNote(null);
    toast({ title: "Note deleted." });
  };

  const selectedFolder = useMemo(() => {
    if (selectedFolderId === BIBLE_STUDY_FOLDER_ID) return bibleStudyFolder;
    return regularFolders?.find(f => f.id === selectedFolderId);
  }, [selectedFolderId, regularFolders, bibleStudyFolder]);

  if (!firebase) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;

  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24 h-full animate-in fade-in duration-700">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary italic uppercase tracking-tighter">My Notes</h1>
        <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={!user} className="rounded-full shadow-lg h-12 px-8 font-black uppercase italic tracking-widest">
              <PlusCircle className="mr-2" /> New Folder
            </Button>
          </DialogTrigger>
          <DialogContent className="rounded-[2.5rem] border-none shadow-2xl p-8">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black italic uppercase tracking-tighter">Create Folder</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="folder-name" className="text-[10px] font-black uppercase opacity-60 ml-1">Identity Name</Label>
                <Input id="folder-name" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)} placeholder="e.g., Business Strategy" className="h-12 rounded-xl bg-muted/30 border-none shadow-inner font-bold" />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateFolder} className="w-full h-12 rounded-xl font-black uppercase italic tracking-widest">Generate Node</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-8 h-[calc(100vh-16rem)]">
        <Card className="md:col-span-1 border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-card/50 backdrop-blur-sm">
          <CardHeader className="bg-primary/5 p-6 border-b">
            <CardTitle className="text-xs font-black uppercase tracking-[0.3em] text-primary">Folders</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            <ScrollArea className="h-full">
              <div className="space-y-2">
                <Button
                  variant={selectedFolderId === bibleStudyFolder.id ? 'secondary' : 'ghost'}
                  className={cn("w-full justify-start font-black uppercase italic tracking-tighter h-12 rounded-xl", selectedFolderId === bibleStudyFolder.id && "bg-primary/10 text-primary")}
                  onClick={() => { setSelectedFolderId(bibleStudyFolder.id); setSelectedNote(null); }}
                >
                  <BookOpen className="mr-3 h-4 w-4" /> {bibleStudyFolder.name}
                </Button>
                {regularFolders?.map((folder) => (
                  <Button
                    key={folder.id}
                    variant={selectedFolderId === folder.id ? 'secondary' : 'ghost'}
                    className={cn("w-full justify-start font-black uppercase italic tracking-tighter h-12 rounded-xl", selectedFolderId === folder.id && "bg-primary/10 text-primary")}
                    onClick={() => { setSelectedFolderId(folder.id); setSelectedNote(null); }}
                  >
                    <Folder className="mr-3 h-4 w-4" /> {folder.name}
                  </Button>
                ))}
                {!user && <p className="text-muted-foreground text-xs p-4 italic">Sign in to sync your archives. 🌿</p>}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          <Card className="lg:col-span-1 flex flex-col h-full border-none shadow-xl rounded-[2.5rem] bg-card overflow-hidden">
            <CardHeader className="flex-row items-center justify-between p-6 bg-muted/20 border-b">
              <CardTitle className="text-sm font-black uppercase tracking-widest opacity-60 truncate max-w-[150px]">{selectedFolder?.name || 'Archive'}</CardTitle>
              <Button size="sm" onClick={handleCreateNote} disabled={!selectedFolderId || !user} className="rounded-full h-10 px-6 font-black uppercase italic text-[10px]">
                <PlusCircle className="mr-1.5 h-3.5 w-3.5" /> New Note
              </Button>
            </CardHeader>
            <CardContent className="p-2 flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                <div className="p-2 space-y-2">
                  {notesInSelectedFolder.map((note) => (
                    <div key={note.id} onClick={() => setSelectedNote(note)} className={cn(
                      "p-5 rounded-2xl cursor-pointer transition-all border-2",
                      selectedNote?.id === note.id ? "border-primary bg-primary/5 shadow-md" : "border-transparent hover:bg-muted/50"
                    )}>
                      <h3 className="font-black italic uppercase tracking-tighter text-sm truncate">{note.title || 'Untitled Node'}</h3>
                      <p className="text-[10px] text-muted-foreground truncate font-medium opacity-60 mt-1">{note.content || 'Awaiting transmission...'}</p>
                    </div>
                  ))}
                  {notesInSelectedFolder.length === 0 && (
                    <div className="py-20 text-center opacity-20 flex flex-col items-center gap-4">
                      <FileText className="h-12 w-12" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Node Silent</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
          
          <Card className="lg:col-span-1 flex flex-col h-full border-none shadow-2xl rounded-[2.5rem] bg-card overflow-hidden">
            {selectedNote ? (
              <div className="flex flex-col h-full">
                <CardHeader className="flex-row justify-between items-center p-6 border-b">
                  <Input 
                    placeholder="Objective Label"
                    value={selectedNote.title}
                    onChange={(e) => handleUpdateNote('title', e.target.value)}
                    className="text-xl font-black italic uppercase tracking-tighter border-none bg-transparent shadow-none p-0 focus-visible:ring-0"
                  />
                  <Button variant="ghost" size="icon" className="text-destructive hover:bg-red-50 rounded-full h-10 w-10 shrink-0" onClick={() => handleDeleteNote(selectedNote.id)}>
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </CardHeader>
                <CardContent className="p-6 flex-1 bg-muted/10">
                  <Textarea
                    placeholder="Establish your vision node here..."
                    value={selectedNote.content}
                    onChange={(e) => handleUpdateNote('content', e.target.value)}
                    className="h-full resize-none border-none bg-transparent shadow-none p-0 focus-visible:ring-0 text-base font-medium leading-relaxed italic"
                  />
                </CardContent>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full p-12 text-center space-y-6 opacity-30">
                <Zap className="h-16 w-16 text-primary animate-pulse" />
                <p className="font-black italic uppercase tracking-tighter text-xl">Select a Node to Sync</p>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

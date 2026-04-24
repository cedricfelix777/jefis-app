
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
import { Folder, FileText, PlusCircle, Trash2, BookOpen } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase';
import { collection, doc, orderBy, query, serverTimestamp, Timestamp, where } from 'firebase/firestore';
import { useLifeSyncStore } from '@/lib/store';

type Note = {
  id: string;
  title: string;
  content: string;
  folderId: string; // Will be a regular folder ID or the special "bible-study" ID
  lastModified: Timestamp;
};

type NoteFolder = {
  id:string;
  name: string;
};

// Special ID for the Bible Study virtual folder
const BIBLE_STUDY_FOLDER_ID = 'bible-study-notes';
const BIBLE_STUDY_FOLDER_NAME = 'Bible Study Notes';

export default function NotesPage() {
  const { user, firestore } = useFirebase();
  const { toast } = useToast();
  const { noteFromTask, setNoteFromTask } = useLifeSyncStore();

  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  // Firestore collections
  const foldersCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'noteFolders');
  }, [firestore, user]);

  const notesCollectionRef = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'users', user.uid, 'notes');
  }, [firestore, user]);
  
  // Fetch regular folders, excluding a "Bible Study Notes" folder if it exists by name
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

  // Life-Sync Effect: Create note from task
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
    }
    createNoteFromTask();
}, [noteFromTask, foldersLoading, notesLoading, user, notesCollectionRef, regularFolders, setNoteFromTask, toast]);


  // Set a default folder if none is selected
  useEffect(() => {
      if (!selectedFolderId && regularFolders && regularFolders.length > 0) {
          setSelectedFolderId(regularFolders[0].id);
      } else if (!selectedFolderId && regularFolders && regularFolders.length === 0) {
          setSelectedFolderId(BIBLE_STUDY_FOLDER_ID); // Default to bible study if no other folders
      }
  }, [regularFolders, selectedFolderId]);
  
  const notesInSelectedFolder = useMemo(() => {
    if (!selectedFolderId || !allNotes) return [];
    return allNotes.filter(n => n.folderId === selectedFolderId);
  }, [allNotes, selectedFolderId]);


  const handleCreateFolder = () => {
    if (!newFolderName.trim() || !foldersCollectionRef) {
      toast({
        variant: 'destructive',
        title: 'Folder name cannot be empty.',
      });
      return;
    }
     if (newFolderName.trim() === BIBLE_STUDY_FOLDER_NAME) {
      toast({
        variant: 'destructive',
        title: 'Reserved Name',
        description: `"${BIBLE_STUDY_FOLDER_NAME}" is a special folder.`,
      });
      return;
    }
    addDocumentNonBlocking(foldersCollectionRef, { name: newFolderName, userId: user?.uid });
    setNewFolderName('');
    setIsFolderDialogOpen(false);
    toast({ title: `Folder "${newFolderName}" created!` });
  };
  
  const handleCreateNote = async () => {
    if (!selectedFolderId || !notesCollectionRef) return;
    
    // If it's a regular folder and it doesn't exist (e.g., deleted), do nothing.
    if (selectedFolderId !== BIBLE_STUDY_FOLDER_ID && !regularFolders?.find(f => f.id === selectedFolderId)) {
        toast({variant: 'destructive', title: 'Folder not found'});
        return;
    }
    
    const newNote = {
      title: 'New Note',
      content: '',
      folderId: selectedFolderId, // Use the selected folder ID
      lastModified: serverTimestamp(),
      userId: user?.uid
    };
    
    const docRef = await addDocumentNonBlocking(notesCollectionRef, newNote);
    if(docRef) {
        setSelectedNote({ ...newNote, id: docRef.id, lastModified: Timestamp.now() });
    }
  };
  
  const handleUpdateNote = (field: 'title' | 'content', value: string) => {
    if (!selectedNote || !notesCollectionRef) return;
    const updatedNote = { ...selectedNote, [field]: value, lastModified: Timestamp.now() };
    setSelectedNote(updatedNote);
    
    const docRef = doc(notesCollectionRef, selectedNote.id);
    updateDocumentNonBlocking(docRef, { [field]: value, lastModified: serverTimestamp() });
  }

  const handleDeleteNote = (noteId: string) => {
     if (!notesCollectionRef) return;
     const docRef = doc(notesCollectionRef, noteId);
     deleteDocumentNonBlocking(docRef);

     if (selectedNote?.id === noteId) {
         setSelectedNote(null);
     }
     toast({ title: "Note deleted." });
  }

  const selectedFolder = useMemo(() => {
    if (selectedFolderId === BIBLE_STUDY_FOLDER_ID) return bibleStudyFolder;
    return regularFolders?.find(f => f.id === selectedFolderId);
  }, [selectedFolderId, regularFolders, bibleStudyFolder]);

  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24 h-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          My Notes
        </h1>
        <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={!user}>
              <PlusCircle className="mr-2" /> New Folder
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a New Folder</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="folder-name" className="text-right">
                  Name
                </Label>
                <Input
                  id="folder-name"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  className="col-span-3"
                  placeholder="e.g., Work Projects"
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleCreateFolder}>Create Folder</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-3 gap-8 h-[calc(100vh-14rem)]">
        {/* Folders List */}
        <Card className="md:col-span-1 overflow-y-auto">
          <CardHeader>
            <CardTitle>Folders</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {foldersLoading && <p>Loading folders...</p>}
              {!user && !foldersLoading && <p className="text-muted-foreground text-sm">Please log in to see your folders.</p>}
              
              {/* Special Bible Study Folder */}
               <Button
                  variant={selectedFolderId === bibleStudyFolder.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start font-semibold"
                  onClick={() => {
                      setSelectedFolderId(bibleStudyFolder.id);
                      setSelectedNote(null);
                  }}
                >
                  <BookOpen className="mr-2 h-4 w-4" />
                  {bibleStudyFolder.name}
                </Button>

              {regularFolders?.map((folder) => (
                <Button
                  key={folder.id}
                  variant={selectedFolderId === folder.id ? 'secondary' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => {
                      setSelectedFolderId(folder.id);
                      setSelectedNote(null);
                  }}
                >
                  <Folder className="mr-2 h-4 w-4" />
                  {folder.name}
                </Button>
              ))}

              {user && !foldersLoading && !regularFolders?.length && (
                 <p className="text-muted-foreground text-sm px-4 pt-2">No other folders yet. Create one!</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Notes List & Editor */}
        <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          <Card className="lg:col-span-1 flex flex-col h-full">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{selectedFolder?.name || 'Notes'}</CardTitle>
              <Button size="sm" onClick={handleCreateNote} disabled={!selectedFolderId || !user}>
                <PlusCircle className="mr-2" /> New Note
              </Button>
            </CardHeader>
            <CardContent className="overflow-y-auto flex-1">
              {notesLoading && <p>Loading notes...</p>}
              {!notesLoading && notesInSelectedFolder && notesInSelectedFolder.length > 0 ? (
                <div className="space-y-2">
                    {notesInSelectedFolder.map((note) => (
                    <div key={note.id} onClick={() => setSelectedNote(note)} className={cn(
                        "p-3 rounded-lg cursor-pointer border-2",
                        selectedNote?.id === note.id ? "border-primary bg-primary/5" : "border-transparent hover:bg-muted"
                    )}>
                        <h3 className="font-semibold truncate">{note.title || 'Untitled Note'}</h3>
                        <p className="text-sm text-muted-foreground truncate">{note.content || 'No content'}</p>
                    </div>
                  ))}
                </div>
              ) : (
                !notesLoading && (
                    <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                        <FileText className="h-12 w-12 mb-4" />
                        <h3 className="font-semibold">No notes in this folder.</h3>
                        <p className="text-sm">Create a new note to get started.</p>
                    </div>
                )
              )}
            </CardContent>
          </Card>
          
          {/* Note Editor */}
           <Card className="lg:col-span-1 flex flex-col h-full">
                {selectedNote ? (
                    <div className="flex flex-col h-full">
                         <CardHeader className="flex-row justify-between items-center">
                            <CardTitle className="truncate w-full">
                                <Input 
                                    placeholder="Note Title"
                                    value={selectedNote.title}
                                    onChange={(e) => handleUpdateNote('title', e.target.value)}
                                    className="text-2xl font-semibold leading-none tracking-tight border-0 shadow-none px-0 focus-visible:ring-0 h-auto"
                                />
                            </CardTitle>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteNote(selectedNote.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                         </CardHeader>
                         <CardContent className="flex-1 flex flex-col gap-4">
                             <Textarea
                                placeholder="Start writing your note here..."
                                value={selectedNote.content}
                                onChange={(e) => handleUpdateNote('content', e.target.value)}
                                className="flex-1 text-base resize-none border-0 shadow-none px-0 focus-visible:ring-0"
                            />
                         </CardContent>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                        <p>Select a note to view or edit</p>
                    </div>
                )}
           </Card>
        </div>
      </div>
    </div>
  );
}

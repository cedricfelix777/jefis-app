
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Folder, FileText, PlusCircle, Trash2, Edit } from 'lucide-react';
import { useState } from 'react';

type Note = {
  id: string;
  title: string;
  content: string;
  lastModified: number;
};

type Folder = {
  id: string;
  name: string;
  notes: Note[];
};

export default function NotesPage() {
  const [folders, setFolders] = useState<Folder[]>([
    { id: 'default', name: 'My First Folder', notes: [] },
  ]);
  const [selectedFolderId, setSelectedFolderId] = useState<string>('default');
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);

  const [isFolderDialogOpen, setIsFolderDialogOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const { toast } = useToast();

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);

  const handleCreateFolder = () => {
    if (!newFolderName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Folder name cannot be empty.',
      });
      return;
    }
    const newFolder: Folder = {
      id: crypto.randomUUID(),
      name: newFolderName,
      notes: [],
    };
    setFolders([...folders, newFolder]);
    setSelectedFolderId(newFolder.id);
    setNewFolderName('');
    setIsFolderDialogOpen(false);
    toast({ title: `Folder "${newFolderName}" created!` });
  };

  const handleCreateNote = () => {
    if (!selectedFolder) return;

    const newNote: Note = {
      id: crypto.randomUUID(),
      title: 'New Note',
      content: '',
      lastModified: Date.now(),
    };

    const updatedFolders = folders.map((f) =>
      f.id === selectedFolderId ? { ...f, notes: [newNote, ...f.notes] } : f
    );
    setFolders(updatedFolders);
    setSelectedNote(newNote);
  };
  
  const handleUpdateNote = (field: 'title' | 'content', value: string) => {
    if (!selectedNote || !selectedFolder) return;

    const updatedNote = { ...selectedNote, [field]: value, lastModified: Date.now() };
    setSelectedNote(updatedNote);

    const updatedFolders = folders.map(f => f.id === selectedFolderId ? {
      ...f,
      notes: f.notes.map(n => n.id === selectedNote.id ? updatedNote : n)
    } : f);

    setFolders(updatedFolders);
  }

  const handleDeleteNote = (noteId: string) => {
     if (!selectedFolder) return;
     const updatedFolders = folders.map(f => f.id === selectedFolderId ? {
         ...f,
         notes: f.notes.filter(n => n.id !== noteId)
     } : f);
     setFolders(updatedFolders);
     if (selectedNote?.id === noteId) {
         setSelectedNote(null);
     }
     toast({ title: "Note deleted." });
  }


  return (
    <div className="container max-w-7xl mx-auto py-12 px-4 pb-24 h-full">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-headline font-bold text-primary">
          My Notes
        </h1>
        <Dialog open={isFolderDialogOpen} onOpenChange={setIsFolderDialogOpen}>
          <DialogTrigger asChild>
            <Button>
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
              {folders.map((folder) => (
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
            </div>
          </CardContent>
        </Card>

        {/* Notes List & Editor */}
        <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">
          <Card className="lg:col-span-1 flex flex-col h-full">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{selectedFolder?.name || 'Notes'}</CardTitle>
              <Button size="sm" onClick={handleCreateNote} disabled={!selectedFolder}>
                <PlusCircle className="mr-2" /> New Note
              </Button>
            </CardHeader>
            <CardContent className="overflow-y-auto flex-1">
              {selectedFolder && selectedFolder.notes.length > 0 ? (
                <div className="space-y-2">
                    {selectedFolder.notes
                        .sort((a,b) => b.lastModified - a.lastModified)
                        .map((note) => (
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
                <div className="text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                    <FileText className="h-12 w-12 mb-4" />
                    <h3 className="font-semibold">No notes in this folder.</h3>
                    <p className="text-sm">Create a new note to get started.</p>
                </div>
              )}
            </CardContent>
          </Card>
          
          {/* Note Editor */}
           <Card className="lg:col-span-1 flex flex-col h-full">
                {selectedNote ? (
                    <div className="flex flex-col h-full">
                         <CardHeader className="flex-row justify-between items-center">
                            <CardTitle className="truncate">{selectedNote.title || 'Untitled Note'}</CardTitle>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteNote(selectedNote.id)}>
                                <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                         </CardHeader>
                         <CardContent className="flex-1 flex flex-col gap-4">
                             <Input 
                                placeholder="Note Title"
                                value={selectedNote.title}
                                onChange={(e) => handleUpdateNote('title', e.target.value)}
                                className="text-lg font-semibold border-0 shadow-none px-0 focus-visible:ring-0"
                             />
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

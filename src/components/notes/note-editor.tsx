
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { notes as initialNotes, courses } from '@/lib/data';
import { Note, Course } from '@/lib/types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Textarea } from '../ui/textarea';
import { formatDistanceToNow } from 'date-fns';
import { PlusCircle, Search, Bold, Italic, List } from 'lucide-react';


function NoteListItem({ note, selectedNoteId, onSelectNote }: { note: Note, selectedNoteId: string | null, onSelectNote: (note: Note) => void }) {
    const course = courses.find(c => c.id === note.courseId);
    const [updatedAt, setUpdatedAt] = useState('');

    useEffect(() => {
        setUpdatedAt(formatDistanceToNow(note.updatedAt, { addSuffix: true }));
    }, [note.updatedAt]);

    return (
        <Card
            className={`cursor-pointer transition-all ${selectedNoteId === note.id ? 'border-primary' : ''}`}
            onClick={() => onSelectNote(note)}
        >
            <CardHeader className="pb-2">
                <CardTitle className="text-base truncate">{note.title}</CardTitle>
                <CardDescription>
                    {course?.name} &bull; {updatedAt || <>&nbsp;</>}
                </CardDescription>
            </CardHeader>
        </Card>
    );
}


export function NoteEditor() {
  const [notes, setNotes] = useState<Note[]>(initialNotes);
  const [selectedNote, setSelectedNote] = useState<Note | null>(notes[0] || null);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredNotes = useMemo(() => {
    if (!searchTerm) return notes;
    return notes.filter(note =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [notes, searchTerm]);

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
  };
  
  const handleNewNote = () => {
    const newNote: Note = {
      id: `n${Date.now()}`,
      title: 'New Note',
      content: '',
      courseId: courses[0].id,
      tags: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    setNotes([newNote, ...notes]);
    setSelectedNote(newNote);
  };
  
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if(selectedNote) {
        const updatedNote = { ...selectedNote, content: e.target.value, updatedAt: new Date() };
        setSelectedNote(updatedNote);
        setNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
    }
  }

  return (
    <div className="grid md:grid-cols-[300px_1fr] lg:grid-cols-[350px_1fr] gap-6 h-[calc(100vh-10rem)]">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">My Notes</h2>
            <Button size="sm" variant="outline" onClick={handleNewNote}>
                <PlusCircle className="h-4 w-4 mr-2" />
                New Note
            </Button>
        </div>
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search notes..." 
            className="pl-8" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex-1 overflow-y-auto pr-2 space-y-2">
          {filteredNotes.map(note => (
             <NoteListItem 
                key={note.id} 
                note={note} 
                selectedNoteId={selectedNote?.id || null}
                onSelectNote={handleSelectNote}
             />
          ))}
        </div>
      </div>
      
      <Card className="flex flex-col h-full">
        {selectedNote ? (
          <>
            <CardHeader>
              <Input 
                className="text-2xl font-bold border-0 shadow-none focus-visible:ring-0 p-0 h-auto" 
                value={selectedNote.title} 
                onChange={(e) => {
                    const updatedNote = { ...selectedNote, title: e.target.value, updatedAt: new Date() };
                    setSelectedNote(updatedNote);
                    setNotes(notes.map(n => n.id === updatedNote.id ? updatedNote : n));
                }}
              />
              <div className="flex gap-2 pt-2">
                {selectedNote.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
              </div>
            </CardHeader>
            <div className="border-t p-2 flex items-center gap-1">
                <Button variant="ghost" size="icon" disabled><Bold className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" disabled><Italic className="h-4 w-4" /></Button>
                <Button variant="ghost" size="icon" disabled><List className="h-4 w-4" /></Button>
            </div>
            <CardContent className="flex-1 p-0">
              <Textarea
                placeholder="Start writing..."
                className="w-full h-full border-0 rounded-none resize-none focus-visible:ring-0"
                value={selectedNote.content}
                onChange={handleContentChange}
              />
            </CardContent>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <h3 className="text-xl font-semibold">Select a note</h3>
            <p className="text-muted-foreground">Choose a note from the list to view or edit it, or create a new one.</p>
          </div>
        )}
      </Card>
    </div>
  );
}

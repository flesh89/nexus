'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Search } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import type { Note } from '@/lib/types';
import { format } from 'date-fns';

export default function NotesPage() {
  const { state, addNote, editNote, deleteNote, logActivity, t } = useAppContext();
  const [selectedNote, setSelectedNote] = React.useState<Note | null>(null);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [isEditing, setIsEditing] = React.useState(false);

  const [title, setTitle] = React.useState('');
  const [content, setContent] = React.useState('');

  const filteredNotes = state.notes.filter(note => 
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  ).sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  const handleSelectNote = (note: Note) => {
    setSelectedNote(note);
    setTitle(note.title);
    setContent(note.content);
    setIsEditing(false);
  };

  const handleNewNote = () => {
    setSelectedNote(null);
    setTitle(t('notes_new_note_title'));
    setContent('');
    setIsEditing(true);
  };
  
  const handleSave = () => {
    if (!title.trim() && !content.trim()) return;

    if (selectedNote) {
      editNote({ ...selectedNote, title, content });
      logActivity(`${t('log_edited_note')}: "${title}"`);
    } else {
      const newNote = addNote({ title, content });
      logActivity(`${t('log_created_note')}: "${title}"`);
      setSelectedNote(newNote); // Select the new note after creation
    }
    setIsEditing(false);
  };
  
  const handleDelete = () => {
      if (selectedNote) {
          logActivity(`${t('log_deleted_note')}: "${selectedNote.title}"`);
          deleteNote(selectedNote.id);
          setSelectedNote(null);
          setTitle('');
          setContent('');
          setIsEditing(false);
      }
  };

  return (
    <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-10rem)]">
      <div className="md:col-span-1 flex flex-col gap-4">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder={t('notes_search_placeholder')}
            className="pl-8" 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button onClick={handleNewNote}><PlusCircle className="mr-2 h-4 w-4"/> {t('notes_new_note_button')}</Button>
        <div className="flex-1 overflow-y-auto border rounded-lg">
          {filteredNotes.map(note => (
            <div 
              key={note.id}
              onClick={() => handleSelectNote(note)}
              className={`p-4 cursor-pointer border-b ${selectedNote?.id === note.id ? 'bg-muted' : 'hover:bg-muted/50'}`}
            >
              <h3 className="font-semibold truncate">{note.title}</h3>
              <p className="text-sm text-muted-foreground truncate">{note.content || t('notes_no_content')}</p>
              <p className="text-xs text-muted-foreground mt-1">{format(new Date(note.updatedAt), 'PPp')}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="md:col-span-2">
        { (selectedNote || isEditing) ? (
          <Card className="h-full flex flex-col">
            <CardHeader>
              <div className="flex justify-between items-start">
                  {isEditing ? (
                     <Input 
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="text-2xl font-bold p-0 border-0 shadow-none focus-visible:ring-0"
                      />
                  ) : (
                    <CardTitle>{title}</CardTitle>
                  )}
              </div>
               <CardDescription>
                {t('notes_last_updated')}: {selectedNote ? format(new Date(selectedNote.updatedAt), 'PPp') : t('notes_last_updated_now')}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-y-auto">
              {isEditing ? (
                  <Textarea 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="h-full resize-none border-0 p-0 shadow-none focus-visible:ring-0"
                  />
              ): (
                <p className="whitespace-pre-wrap">{content}</p>
              )}
            </CardContent>
             <CardFooter className="justify-end gap-2">
                {isEditing ? (
                     <Button onClick={handleSave}>{t('button_save')}</Button>
                ) : (
                    <Button onClick={() => setIsEditing(true)}>{t('button_edit')}</Button>
                )}
                 {(selectedNote) && (
                    <Button variant="destructive" onClick={handleDelete}>{t('button_delete')}</Button>
                 )}
            </CardFooter>
          </Card>
        ) : (
          <div className="flex items-center justify-center h-full border rounded-lg bg-muted/50">
            <div className="text-center">
              <p className="text-muted-foreground">{t('notes_select_or_create')}</p>
              <Button onClick={handleNewNote} className="mt-4">
                <PlusCircle className="mr-2 h-4 w-4"/> {t('notes_new_note_button')}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

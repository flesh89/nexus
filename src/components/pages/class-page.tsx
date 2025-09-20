'use client';

import * as React from 'react';
import { useAppContext } from '@/context/app-context';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Send, MessageSquare, BookOpen, CheckSquare, Info, ShieldX, PlusCircle, UserPlus, Loader2 } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Note, Todo, SpaceMessage, Space } from '@/lib/types';
import { Input } from '@/components/ui/input';
import { db } from '@/lib/firebase-config';
import { collection, onSnapshot, query, orderBy, where, doc, getDoc, updateDoc, addDoc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


function ChatGuidelines() {
    return (
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Linee Guida della Community</AlertDialogTitle>
                <AlertDialogDescription asChild>
                    <div>
                        <p>Per mantenere un ambiente di studio positivo e produttivo, ti chiediamo di seguire queste semplici regole:</p>
                        <ul className="list-disc list-inside mt-4 space-y-2">
                            <li>
                                <strong>Sii Rispettoso:</strong> Tratta tutti con cortesia. Non sono tollerati attacchi personali, insulti o linguaggio ostile.
                            </li>
                            <li>
                                <strong>Rimani in Argomento:</strong> Cerca di mantenere le conversazioni pertinenti agli argomenti di studio.
                            </li>
                            <li>
                                <strong>Niente Spam:</strong> Non pubblicare messaggi ripetitivi, pubblicità o link non pertinenti.
                            </li>
                            <li>
                                <strong>Nessun Contenuto Inappropriato:</strong> È vietato condividere materiale offensivo, illegale o esplicito.
                            </li>
                            <li>
                                <strong>Collabora:</strong> Aiuta gli altri quando puoi e non aver paura di fare domande. Siamo tutti qui per imparare insieme.
                            </li>
                        </ul>
                        <p className="mt-4 text-sm text-destructive">
                            La violazione di queste regole comporterà l'assegnazione di "strike". Dopo 3 strike, verrai bloccato permanentemente dalla chat.
                        </p>
                    </div>
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogAction>Ho capito</AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    )
}

function ClassChat({ spaceId }: { spaceId: string }) {
    const { state, addSharedMessage } = useAppContext();
    const [newMessage, setNewMessage] = React.useState('');
    const [messages, setMessages] = React.useState<SpaceMessage[]>([]);
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if (!spaceId) return;
        const messagesColRef = collection(db, 'spaces', spaceId, 'messages');
        const q = query(messagesColRef, orderBy('timestamp', 'asc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newMessages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SpaceMessage));
            setMessages(newMessages);
        });

        return () => unsubscribe();
    }, [spaceId]);

    React.useEffect(() => {
        const scrollable = scrollAreaRef.current?.querySelector('div');
        if (scrollable) {
            scrollable.scrollTo({ top: scrollable.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);

    const handleSendMessage = () => {
        if (!newMessage.trim() || !state.user || !spaceId) return;
        addSharedMessage(spaceId, {
            text: newMessage,
            timestamp: new Date().toISOString(),
            senderId: state.user.id,
            senderName: state.user.name,
        });
        setNewMessage('');
    };
    
    if (!state.user) return null;
    
    if (state.user.isBlocked) {
        return (
            <div className="flex flex-col h-full items-center justify-center text-center p-6">
                <ShieldX className="h-16 w-16 text-destructive mb-4" />
                <h3 className="text-xl font-semibold">Accesso alla chat bloccato</h3>
                <p className="text-muted-foreground mt-2">
                    Non puoi inviare messaggi perché hai violato le linee guida della community.
                </p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full">
            <div className="flex-1 overflow-hidden">
                <ScrollArea className="h-full" ref={scrollAreaRef}>
                    <div className="p-4 space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center text-muted-foreground pt-10">
                                <MessageSquare className="h-10 w-10 mx-auto mb-2" />
                                <p>Nessun messaggio ancora. Inizia la conversazione!</p>
                            </div>
                        )}
                        {messages.map(msg => (
                            <div key={msg.id} className={`flex items-start gap-3 ${msg.senderId === state.user?.id ? 'flex-row-reverse' : ''}`}>
                                 <Avatar className="h-8 w-8">
                                    <AvatarFallback>{msg.senderName.substring(0, 1)}</AvatarFallback>
                                </Avatar>
                                <div className={`p-3 rounded-lg max-w-sm ${msg.senderId === state.user?.id ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                                    <p className="text-sm font-semibold mb-1">{msg.senderId !== state.user?.id ? msg.senderName : ''}</p>
                                    <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                                    <p className="text-xs text-right mt-1 opacity-70">{format(parseISO(msg.timestamp), 'HH:mm')}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </div>
            <div className="p-4 border-t">
                <div className="flex items-center gap-2">
                    <Textarea 
                        placeholder="Scrivi un messaggio..."
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        onKeyDown={e => {
                             if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                            }
                        }}
                        rows={1}
                        className="flex-1 resize-none"
                    />
                    <Button onClick={handleSendMessage} disabled={!newMessage.trim()} size="icon">
                        <Send className="h-4 w-4" />
                        <span className="sr-only">Invia</span>
                    </Button>
                </div>
            </div>
        </div>
    )
}

function ClassNotes({ spaceId }: { spaceId: string }) {
    const { state } = useAppContext();
    const [notes, setNotes] = React.useState<Note[]>([]);
    const [selectedNote, setSelectedNote] = React.useState<Note | null>(null);
    const [isEditing, setIsEditing] = React.useState(false);
    const [title, setTitle] = React.useState('');
    const [content, setContent] = React.useState('');

     React.useEffect(() => {
        if (!spaceId) return;
        const notesColRef = collection(db, 'spaces', spaceId, 'notes');
        const q = query(notesColRef, orderBy('updatedAt', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newNotes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Note));
            setNotes(newNotes);
        });
        return () => unsubscribe();
    }, [spaceId]);

    const handleSelectNote = (note: Note) => {
        setSelectedNote(note);
        setTitle(note.title);
        setContent(note.content);
        setIsEditing(false);
    };

    const handleNewNote = () => {
        setSelectedNote(null);
        setTitle('Nuova nota condivisa');
        setContent('');
        setIsEditing(true);
    };

    const handleSave = async () => {
        if (!title.trim() && !content.trim() || !spaceId) return;

        if (selectedNote) {
            const noteRef = doc(db, 'spaces', spaceId, 'notes', selectedNote.id);
            await updateDoc(noteRef, { title, content, updatedAt: new Date().toISOString() });
        } else {
            const notesColRef = collection(db, 'spaces', spaceId, 'notes');
            const newNote = { title, content, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), authorId: state.user?.id };
            await addDoc(notesColRef, newNote);
        }
        setIsEditing(false);
        setSelectedNote(null);
    };

    const handleDelete = async () => {
        if (selectedNote && spaceId) {
            await deleteDoc(doc(db, 'spaces', spaceId, 'notes', selectedNote.id));
            setSelectedNote(null);
            setTitle('');
            setContent('');
            setIsEditing(false);
        }
    };
    
    return (
        <div className="grid md:grid-cols-3 gap-6 h-full">
            <div className="md:col-span-1 flex flex-col gap-4 p-4">
                <Button onClick={handleNewNote}><PlusCircle className="mr-2 h-4 w-4"/> Nuova Nota</Button>
                <div className="flex-1 overflow-y-auto border rounded-lg">
                    {notes.map(note => (
                        <div key={note.id} onClick={() => handleSelectNote(note)} className={`p-4 cursor-pointer border-b ${selectedNote?.id === note.id ? 'bg-muted' : 'hover:bg-muted/50'}`}>
                            <h3 className="font-semibold truncate">{note.title}</h3>
                            <p className="text-sm text-muted-foreground truncate">{note.content || "Nessun contenuto"}</p>
                            <p className="text-xs text-muted-foreground mt-1">{format(parseISO(note.updatedAt), 'PPp')}</p>
                        </div>
                    ))}
                     {notes.length === 0 && <p className="text-center text-muted-foreground p-4">Nessuna nota condivisa.</p>}
                </div>
            </div>
            <div className="md:col-span-2 p-4 pl-0">
                { (selectedNote || isEditing) ? (
                    <Card className="h-full flex flex-col">
                        <CardHeader>
                            {isEditing ? <Input value={title} onChange={(e) => setTitle(e.target.value)} className="text-2xl font-bold p-0 border-0 shadow-none focus-visible:ring-0" /> : <CardTitle>{title}</CardTitle>}
                            <CardDescription>Ultimo aggiornamento: {selectedNote ? format(parseISO(selectedNote.updatedAt), 'PPp') : "Adesso"}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-y-auto">
                            {isEditing ? <Textarea value={content} onChange={(e) => setContent(e.target.value)} className="h-full resize-none border-0 p-0 shadow-none focus-visible:ring-0" /> : <p className="whitespace-pre-wrap">{content}</p>}
                        </CardContent>
                        <CardFooter className="justify-end gap-2">
                            {isEditing ? <Button onClick={handleSave}>Salva</Button> : <Button onClick={() => setIsEditing(true)}>Modifica</Button>}
                            {(selectedNote) && <Button variant="destructive" onClick={handleDelete}>Elimina</Button>}
                        </CardFooter>
                    </Card>
                ) : (
                    <div className="flex items-center justify-center h-full border rounded-lg bg-muted/50"><div className="text-center"><p className="text-muted-foreground">Seleziona una nota o creane una nuova.</p></div></div>
                )}
            </div>
        </div>
    )
}

function ClassTasks({ spaceId }: { spaceId: string }) {
    const [todos, setTodos] = React.useState<Todo[]>([]);
    const [newTodo, setNewTodo] = React.useState('');
    
     React.useEffect(() => {
        if (!spaceId) return;
        const todosColRef = collection(db, 'spaces', spaceId, 'todos');
        const q = query(todosColRef, orderBy('completed'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newTodos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Todo));
            setTodos(newTodos);
        });
        return () => unsubscribe();
    }, [spaceId]);
    
    const handleAddTodo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newTodo.trim() && spaceId) {
            const todosColRef = collection(db, 'spaces', spaceId, 'todos');
            await addDoc(todosColRef, { text: newTodo, completed: false });
            setNewTodo('');
        }
    };
    
     const handleToggleTodo = async (todoId: string) => {
        if (!spaceId) return;
        const todoRef = doc(db, 'spaces', spaceId, 'todos', todoId);
        const docSnap = await getDoc(todoRef);
        if (docSnap.exists()) {
            await updateDoc(todoRef, { completed: !docSnap.data().completed });
        }
    }

    return (
        <div className="p-4 h-full">
            <Card className="h-full">
                <CardHeader><CardTitle>Compiti Condivisi</CardTitle><CardDescription>Lista delle cose da fare per la classe.</CardDescription></CardHeader>
                <CardContent>
                    <form onSubmit={handleAddTodo} className="flex gap-2 mb-4">
                        <Input value={newTodo} onChange={(e) => setNewTodo(e.target.value)} placeholder="Aggiungi un compito di gruppo..."/>
                        <Button type="submit">Aggiungi</Button>
                    </form>
                    <div className="space-y-2 max-h-[calc(100vh-28rem)] overflow-y-auto">
                        {todos.map(todo => (
                            <div key={todo.id} className="flex items-center gap-2 p-2 rounded-md hover:bg-muted">
                                <input type="checkbox" id={`todo-${todo.id}`} checked={todo.completed} onChange={() => handleToggleTodo(todo.id)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                                <label htmlFor={`todo-${todo.id}`} className={`flex-1 ${todo.completed ? 'line-through text-muted-foreground' : ''}`}>{todo.text}</label>
                            </div>
                        ))}
                         {todos.length === 0 && <p className="text-sm text-center text-muted-foreground py-4">Nessun compito condiviso.</p>}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

function JoinClassDialog() {
    const { state, joinClass } = useAppContext();
    const { toast } = useToast();
    const [className, setClassName] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);

    const handleJoin = async () => {
        if (!className.trim() || !state.user) return;
        setIsLoading(true);
        try {
            const result = await joinClass(className.trim());
            if (result.success) {
                toast({ title: "Successo!", description: `Ti sei unito alla classe "${result.space?.name}".` });
                setIsOpen(false);
                setClassName('');
            } else {
                throw new Error(result.message || 'Impossibile unirsi alla classe.');
            }
        } catch (error) {
            toast({
                title: "Errore",
                description: error instanceof Error ? error.message : "Si è verificato un errore sconosciuto.",
                variant: 'destructive',
            });
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <AlertDialog open={isOpen} onOpenChange={setIsOpen}>
            <AlertDialogTrigger asChild>
                <Button variant="outline"><UserPlus className="mr-2 h-4 w-4" /> Unisciti a una Classe</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Unisciti a una Classe</AlertDialogTitle>
                    <AlertDialogDescription>
                        Inserisci il nome esatto della classe a cui vuoi unirti.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="py-4">
                    <Input 
                        placeholder="Nome della classe..."
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                    />
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Annulla</AlertDialogCancel>
                    <AlertDialogAction onClick={handleJoin} disabled={isLoading || !className.trim()}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Unisciti
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default function ClassPage() {
    const { state, createClass } = useAppContext();
    const [showGuidelines, setShowGuidelines] = React.useState(false);
    const [activeSpaceId, setActiveSpaceId] = React.useState<string | null>(null);

    React.useEffect(() => {
        if (state.spaces && state.spaces.length > 0 && !activeSpaceId) {
            setActiveSpaceId(state.spaces[0].id);
        } else if (state.spaces && state.spaces.length === 0) {
            setActiveSpaceId(null);
        }
    }, [state.spaces, activeSpaceId]);

    const handleCreateClass = () => {
        const className = prompt("Inserisci il nome per la nuova classe:");
        if (className) {
            createClass(className);
        }
    }
  
    return (
        <div className="h-[calc(100vh-12rem)] grid md:grid-cols-4 gap-6">
            <div className="md:col-span-1 flex flex-col gap-4 p-4 border-r">
                <div className="flex flex-col gap-2">
                    <Button onClick={handleCreateClass}><PlusCircle className="mr-2 h-4 w-4"/> Crea Classe</Button>
                    <JoinClassDialog />
                </div>
                <h2 className="font-semibold px-2">Le tue Classi</h2>
                <ScrollArea className="flex-1">
                    <div className="flex flex-col gap-2 pr-4">
                        {state.spaces.map(space => (
                            <Button 
                                key={space.id} 
                                variant={activeSpaceId === space.id ? 'secondary' : 'ghost'}
                                className="w-full justify-start"
                                onClick={() => setActiveSpaceId(space.id)}
                            >
                                {space.name}
                            </Button>
                        ))}
                    </div>
                </ScrollArea>
                <div className="mt-auto">
                    <AlertDialog open={showGuidelines} onOpenChange={setShowGuidelines}>
                        <Button variant="outline" onClick={() => setShowGuidelines(true)} className="w-full">
                            <Info className="mr-2 h-4 w-4" />
                            Linee Guida
                        </Button>
                        <ChatGuidelines />
                    </AlertDialog>
                </div>
            </div>
            <div className="md:col-span-3">
                {activeSpaceId ? (
                    <Card className="h-full">
                        <CardContent className="p-0 h-full">
                            <Tabs defaultValue="chat" className="h-full flex flex-col">
                                <TabsList className="m-2">
                                    <TabsTrigger value="chat"><MessageSquare className="mr-2 h-4 w-4" /> Chat</TabsTrigger>
                                    <TabsTrigger value="notes"><BookOpen className="mr-2 h-4 w-4" /> Note</TabsTrigger>
                                    <TabsTrigger value="tasks"><CheckSquare className="mr-2 h-4 w-4" /> Compiti</TabsTrigger>
                                </TabsList>
                                <TabsContent value="chat" className="flex-1 mt-0">
                                <ClassChat spaceId={activeSpaceId} />
                                </TabsContent>
                                <TabsContent value="notes" className="flex-1 mt-0">
                                    <ClassNotes spaceId={activeSpaceId} />
                                </TabsContent>
                                <TabsContent value="tasks" className="flex-1 mt-0">
                                    <ClassTasks spaceId={activeSpaceId} />
                                </TabsContent>
                            </Tabs>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex items-center justify-center h-full border rounded-lg bg-muted/50">
                        <div className="text-center">
                            <p className="text-muted-foreground mb-4">Non sei in nessuna classe. Creane una o unisciti a una esistente.</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

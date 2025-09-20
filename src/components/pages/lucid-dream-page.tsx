'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardContent, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Moon, Bell, Mic, StopCircle } from 'lucide-react';
import { useAppContext } from '@/context/app-context';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { scheduleCustomAudioPlayback } from '@/lib/native';
import { Input } from '../ui/input';

export default function LucidDreamPage() {
  const [bedtime, setBedtime] = React.useState('23:00');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isRecording, setIsRecording] = React.useState(false);
  const [audioBlob, setAudioBlob] = React.useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = React.useState<string | null>(null);
  const [scheduledTime, setScheduledTime] = React.useState<Date | null>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const { toast } = useToast();
  const { logActivity } = useAppContext();

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setIsRecording(true);
      setAudioBlob(null);
      setAudioUrl(null);
      
      mediaRecorderRef.current = new MediaRecorder(stream);
      const audioChunks: BlobPart[] = [];
      mediaRecorderRef.current.ondataavailable = (event) => {
        audioChunks.push(event.data);
      };
      mediaRecorderRef.current.onstop = () => {
        const blob = new Blob(audioChunks, { type: 'audio/wav' });
        setAudioBlob(blob);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach(track => track.stop()); // Stop microphone
      };
      mediaRecorderRef.current.start();
    } catch (error) {
      console.error("Error accessing microphone:", error);
      toast({
        title: "Accesso al microfono negato",
        description: "Per favore, abilita i permessi del microfono nel tuo browser per registrare l'audio.",
        variant: "destructive"
      });
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleSchedulePlayback = async () => {
    if (!audioBlob) {
        toast({ title: "Nessun audio registrato", description: "Per favore, registra prima un messaggio audio.", variant: "destructive" });
        return;
    }

    setIsLoading(true);
    setScheduledTime(null);
    try {
        const scheduleTime = await scheduleCustomAudioPlayback(bedtime);
        if (scheduleTime) {
            setScheduledTime(scheduleTime);
            toast({
                title: "Promemoria Notturno Programmato",
                description: `Riceverai una notifica intorno alle ${scheduleTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.`,
            });
            logActivity("Programmata una sessione di ripasso audio notturna.");
        } else {
            throw new Error("Non è stato possibile programmare la notifica audio.");
        }
    } catch (error) {
        toast({
            title: "Programmazione Fallita",
            description: error instanceof Error ? error.message : "Errore sconosciuto.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };


  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl">
            <Moon className="h-8 w-8" />
            Sogno Lucido
        </CardTitle>
        <CardDescription>
            Registra la tua voce con i concetti che vuoi ripassare. L'app programmerà una notifica che, una volta toccata, riprodurrà la registrazione.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4 text-center">
            <Label>Fase 1: Registra i tuoi concetti</Label>
            {!isRecording ? (
                 <Button onClick={handleStartRecording} size="lg" className="w-full">
                    <Mic className="mr-2 h-5 w-5" />
                    Inizia Registrazione
                </Button>
            ) : (
                <Button onClick={handleStopRecording} size="lg" variant="destructive" className="w-full">
                    <StopCircle className="mr-2 h-5 w-5 animate-pulse" />
                    Ferma Registrazione
                </Button>
            )}
        </div>

        {audioUrl && (
            <div className="space-y-2">
                <Label>Fase 2: Ascolta e conferma</Label>
                <audio src={audioUrl} controls className="w-full" />
            </div>
        )}

         <div className="space-y-2">
            <Label htmlFor="bedtime">Fase 3: Imposta la tua ora di andare a dormire</Label>
            <Input 
                id="bedtime"
                type="time"
                value={bedtime}
                onChange={(e) => setBedtime(e.target.value)}
                className="w-full md:w-1/2"
                disabled={isLoading || isRecording}
            />
         </div>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Button onClick={handleSchedulePlayback} disabled={!audioBlob || isLoading || isRecording} className="w-full" size="lg">
          {isLoading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Bell className="mr-2 h-4 w-4" />
          )}
          Programma Riproduzione Notturna
        </Button>
        {scheduledTime && (
             <Alert variant="default" className="w-full">
                <Bell className="h-4 w-4" />
                <AlertTitle>Notifica Programmata!</AlertTitle>
                <AlertDescription>
                    Una notifica per il ripasso è stata impostata per le ore {scheduledTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}.
                </AlertDescription>
            </Alert>
        )}
      </CardFooter>
    </Card>
  );
}

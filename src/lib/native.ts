'use client';

import { Capacitor } from '@capacitor/core';
import { LocalNotifications, ScheduleOptions } from '@capacitor/local-notifications';

/**
 * Calcola l'ora di riproduzione ideale basata su cicli di sonno di 90 minuti.
 * Mira a riprodurre l'audio circa 4.5 ore dopo l'ora di andare a letto, per colpire una fase REM.
 * @param bedtime - L'ora in cui l'utente va a dormire (formato HH:mm).
 * @returns L'oggetto Date per l'ora di riproduzione ideale.
 */
const calculateIdealTime = (bedtime: string): Date => {
    const [hours, minutes] = bedtime.split(':').map(Number);
    const now = new Date();
    const bedTimeDate = new Date();
    bedTimeDate.setHours(hours, minutes, 0, 0);

    if (bedTimeDate < now) {
        bedTimeDate.setDate(bedTimeDate.getDate() + 1);
    }
    
    // Mira a 4.5 ore (3 cicli di sonno) dopo l'ora di andare a dormire
    const idealPlaybackTime = new Date(bedTimeDate.getTime() + 4.5 * 60 * 60 * 1000);
    
    return idealPlaybackTime;
}

/**
 * Programma una notifica locale per riprodurre un audio personalizzato.
 * @param bedtime - L'ora in cui l'utente va a dormire (formato HH:mm).
 * @returns Una promise che si risolve con l'oggetto Date programmato se ha successo, o null se fallisce.
 */
export const scheduleCustomAudioPlayback = async (bedtime: string): Promise<Date | null> => {
    if (!Capacitor.isNativePlatform()) {
        console.warn("Le notifiche locali sono disponibili solo nell'app nativa. Simulazione per il web.");
        return calculateIdealTime(bedtime);
    }

    try {
        let permissions = await LocalNotifications.checkPermissions();
        if (permissions.display !== 'granted') {
            permissions = await LocalNotifications.requestPermissions();
        }
        
        if (permissions.display !== 'granted') {
            console.error("Permessi per le notifiche negati.");
            throw new Error("I permessi per le notifiche sono necessari per questa funzione.");
        }
        
        const idealTime = calculateIdealTime(bedtime);

        const options: ScheduleOptions = {
            notifications: [
                {
                    id: 111,
                    title: "Sogno Lucido",
                    body: "È ora di ripassare! Tocca per ascoltare la tua registrazione.",
                    schedule: { at: idealTime },
                    sound: 'beep.aiff', // Placeholder, l'audio personalizzato non è direttamente supportato
                    smallIcon: 'ic_stat_icon_config_sample',
                    largeIcon: 'ic_launcher',
                    extra: {
                        action: 'PLAY_LUCID_DREAM_AUDIO'
                    }
                }
            ]
        };

        await LocalNotifications.schedule(options);
        
        console.log(`Notifica di riproduzione audio programmata per le ${idealTime.toLocaleString()}`);
        return idealTime;

    } catch (error) {
        console.error("Errore durante la programmazione della notifica:", error);
        return null;
    }
};

// Listener per gestire l'azione della notifica quando l'app è in primo piano
if (Capacitor.isNativePlatform()) {
    LocalNotifications.addListener('localNotificationActionPerformed', (notificationAction) => {
        if(notificationAction.notification.extra?.action === 'PLAY_LUCID_DREAM_AUDIO') {
            // Qui si potrebbe implementare la logica per riprodurre l'audio quando l'app si apre
            console.log("Azione 'Sogno Lucido' attivata dalla notifica.");
        }
    });
}

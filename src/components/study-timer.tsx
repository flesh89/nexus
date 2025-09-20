'use client';

import * as React from 'react';
import { Play, Pause, RefreshCw, Timer, Cog } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useAppContext } from '@/context/app-context';
import { useToast } from '@/hooks/use-toast';

const formatTime = (timeInSeconds: number) => {
    const hours = Math.floor(timeInSeconds / 3600);
    const minutes = Math.floor((timeInSeconds % 3600) / 60);
    const seconds = timeInSeconds % 60;
    return [hours, minutes, seconds]
      .map(v => (v < 10 ? '0' + v : v))
      .filter((v, i) => v !== '00' || i > 0)
      .join(':').padStart(4, '00:');
};

const TimeDisplay = React.memo(({ time }: { time: number }) => {
  return <>{formatTime(time)}</>;
});
TimeDisplay.displayName = 'TimeDisplay';


export function StudyTimer() {
    const { state, updateChallengeProgress, logActivity, t } = useAppContext();
    const { toast } = useToast();
    const [time, setTime] = React.useState(0);
    const [isActive, setIsActive] = React.useState(false);
    const intervalRef = React.useRef<NodeJS.Timeout | null>(null);

    const timerChallenge = state.challenges.find(c => c.type === 'timer' && !c.isCompleted);
    
    React.useEffect(() => {
        if (isActive) {
            intervalRef.current = setInterval(() => {
                setTime((prevTime) => prevTime + 1);
            }, 1000);
        } else {
            if (intervalRef.current) clearInterval(intervalRef.current);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive]);

    React.useEffect(() => {
        if (isActive && timerChallenge && !timerChallenge.isCompleted) {
            const totalMinutes = Math.floor(time / 60);
            if (totalMinutes > timerChallenge.progress) {
                updateChallengeProgress(timerChallenge.id, totalMinutes);
            }
        }
    }, [time, isActive, timerChallenge, updateChallengeProgress]);
    
    React.useEffect(() => {
      const challenge = state.challenges.find(c => c.id === timerChallenge?.id);
      // Ensure we only toast once by checking a flag, or by making sure we have a valid challenge that was just completed.
      if (challenge?.isCompleted && !isActive && time > 0) {
          logActivity(`Hai completato la sfida: ${challenge.text}`);
          toast({
              title: "Sfida Completata!",
              description: `Hai guadagnato ${challenge.points} punti per la sessione di studio!`,
          });
          // Reset time here to prevent re-triggering
          setTime(0);
      }
    }, [state.challenges, timerChallenge, isActive, time, logActivity, toast]);

    const handleStartPause = () => {
        if(timerChallenge?.isCompleted) return;
        setIsActive(!isActive);
    };

    const handleReset = () => {
        if (timerChallenge && !timerChallenge.isCompleted) {
            updateChallengeProgress(timerChallenge.id, 0);
        }
        setIsActive(false);
        setTime(0);
    };

    return (
        <div className="flex items-center gap-1">
            <Button variant="outline" size="sm" className="w-[110px]" disabled>
                <Timer className="h-4 w-4 mr-2" />
                <TimeDisplay time={time} />
            </Button>
            <Popover>
                <PopoverTrigger asChild>
                    <Button variant="outline" size="icon" className="h-9 w-9">
                        <Cog className="h-4 w-4"/>
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-2">
                    <div className="flex items-center justify-center gap-2">
                         <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleStartPause}
                            aria-label={isActive ? 'Pause timer' : 'Start timer'}
                            disabled={timerChallenge?.isCompleted}
                        >
                            {isActive ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleReset}
                            aria-label="Reset timer"
                        >
                            <RefreshCw className="h-5 w-5" />
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    );
}

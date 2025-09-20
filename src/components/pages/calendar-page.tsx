'use client';

import * as React from 'react';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useAppContext } from '@/context/app-context';
import type { CalendarEvent } from '@/lib/types';
import { format, isValid } from 'date-fns';
import { useForm, Controller } from 'react-hook-form';

type EventFormData = Omit<CalendarEvent, 'id' | 'reminders'> & {
  reminder_1: boolean;
  reminder_5: boolean;
  reminder_10: boolean;
  reminder_30: boolean;
};

export default function CalendarPage() {
  const { state, addEvent, editEvent, deleteEvent, logActivity, t } = useAppContext();
  const [selectedDate, setSelectedDate] = React.useState<Date | undefined>(undefined);
  const [isMounted, setIsMounted] = React.useState(false);

  React.useEffect(() => {
    setIsMounted(true);
    setSelectedDate(new Date());
  }, []);


  const [selectedEvent, setSelectedEvent] = React.useState<CalendarEvent | null>(null);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const { register, handleSubmit, control, reset, setValue } = useForm<EventFormData>();

  const eventsOnSelectedDate = selectedDate
    ? state.events.filter(
        (event) => {
          const eventDate = new Date(event.date);
          // Check if both dates are valid before formatting
          if (isValid(eventDate) && isValid(selectedDate)) {
             return format(eventDate, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
          }
          return false;
        }
      )
    : [];

  const handleDayClick = (day: Date) => {
    setSelectedDate(day);
  };

  const openEventForm = (event: CalendarEvent | null) => {
    setSelectedEvent(event);
    if (event) {
        reset({
            ...event,
            reminder_1: event.reminders.includes(1),
            reminder_5: event.reminders.includes(5),
            reminder_10: event.reminders.includes(10),
            reminder_30: event.reminders.includes(30),
        });
    } else {
        reset({
            title: '',
            date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : format(new Date(), 'yyyy-MM-dd'),
            time: '',
            description: '',
            recurrence: 'none',
            reminder_1: false,
            reminder_5: true, // 5 min default reminder
            reminder_10: false,
            reminder_30: false,
        });
    }
    setIsFormOpen(true);
  };
  
  const onSubmit = (data: EventFormData) => {
    const reminders: number[] = [];
    if (data.reminder_1) reminders.push(1);
    if (data.reminder_5) reminders.push(5);
    if (data.reminder_10) reminders.push(10);
    if (data.reminder_30) reminders.push(30);

    const eventData = { ...data, reminders };
    
    if (selectedEvent) {
      editEvent({ ...eventData, id: selectedEvent.id });
      logActivity(`${t('log_edited_event')}: "${data.title}"`);
    } else {
      addEvent(eventData);
      logActivity(`${t('log_added_event')}: "${data.title}"`);
    }
    setIsFormOpen(false);
  };
  
  const handleDelete = () => {
      if (selectedEvent) {
          logActivity(`${t('log_deleted_event')}: "${selectedEvent.title}"`);
          deleteEvent(selectedEvent.id);
          setIsFormOpen(false);
      }
  };

  const eventDays = state.events.map(event => new Date(event.date)).filter(isValid);

  if (!isMounted) {
    return null; // or a skeleton loader
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        {isMounted && (
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            onDayClick={handleDayClick}
            className="rounded-md border"
            modifiers={{ booked: eventDays }}
            modifiersClassNames={{ booked: 'bg-primary/20 rounded-full' }}
          />
        )}
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
           <DialogTrigger asChild>
                <Button className="w-full mt-4" onClick={() => openEventForm(null)}>{t('calendar_add_new_event')}</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{selectedEvent ? t('calendar_edit_event') : t('calendar_add_new_event')}</DialogTitle>
                    <DialogDescription>
                        {t('calendar_form_desc')}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">{t('calendar_form_title')}</Label>
                        <Input id="title" {...register('title', { required: true })} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="date">{t('calendar_form_date')}</Label>
                            <Input id="date" type="date" {...register('date', { required: true })} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="time">{t('calendar_form_time')}</Label>
                            <Input id="time" type="time" {...register('time')} />
                        </div>
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="description">{t('calendar_form_description')}</Label>
                        <Textarea id="description" {...register('description')} />
                    </div>
                     <div className="space-y-2">
                        <Label>{t('calendar_form_recurrence')}</Label>
                         <Controller
                            name="recurrence"
                            control={control}
                            defaultValue="none"
                            render={({ field }) => (
                                <Select onValueChange={field.onChange} value={field.value}>
                                    <SelectTrigger>
                                        <SelectValue placeholder={t('calendar_form_select_recurrence')} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">{t('recurrence_none')}</SelectItem>
                                        <SelectItem value="daily">{t('recurrence_daily')}</SelectItem>
                                        <SelectItem value="weekly">{t('recurrence_weekly')}</SelectItem>
                                        <SelectItem value="monthly">{t('recurrence_monthly')}</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>
                    <div className="space-y-2">
                        <Label>{t('calendar_form_reminders')}</Label>
                        <div className="flex items-center gap-4 flex-wrap">
                            {[1, 5, 10, 30].map(mins => (
                                <div key={mins} className="flex items-center space-x-2">
                                     <Checkbox 
                                        id={`reminder-${mins}`} 
                                        {...register(`reminder_${mins}` as keyof EventFormData)}
                                     />
                                    <Label htmlFor={`reminder-${mins}`}>{mins} min</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                    <DialogFooter className='!justify-between'>
                        <div>
                            {selectedEvent && (
                                <Button type="button" variant="destructive" onClick={handleDelete}>{t('button_delete')}</Button>
                            )}
                        </div>
                        <div className="flex gap-2">
                            <Button type="button" variant="ghost" onClick={() => setIsFormOpen(false)}>{t('button_cancel')}</Button>
                            <Button type="submit">{t('button_save')}</Button>
                        </div>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {t('calendar_events_on_date')} {selectedDate ? format(selectedDate, 'd MMMM yyyy') : '...'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {eventsOnSelectedDate.length > 0 ? (
            <ul className="space-y-4">
              {eventsOnSelectedDate.map((event) => (
                <li
                  key={event.id}
                  className="p-3 rounded-md border bg-muted cursor-pointer hover:bg-muted/80"
                  onClick={() => openEventForm(event)}
                >
                  <h4 className="font-semibold">{event.title}</h4>
                  {event.time && <p className="text-sm text-muted-foreground">{event.time}</p>}
                  {event.description && <p className="text-sm mt-1">{event.description}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">{t('calendar_no_events')}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

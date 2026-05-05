'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Bell, Trash2, AlarmClock, CalendarDays } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, where, Timestamp, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { ToastAction } from '@/components/ui/toast';
import { useLifeSyncStore } from '@/lib/store';
import { TickerTape } from '@/components/ticker-tape';

type ReminderType = 'notification' | 'alarm';

type Task = {
  id: string;
  title: string;
  time: string;
  date: Timestamp;
  reminderLeadTime: string;
  reminderType: ReminderType;
  reminderCount: string;
  reminderInterval: string;
};

// We will keep the timeout management on the client side
const taskTimeouts = new Map<string, NodeJS.Timeout[]>();

export default function SchedulerPage() {
    const [date, setDate] = useState<Date | undefined>(undefined);
    const [taskTitle, setTaskTitle] = useState('');
    const [taskTime, setTaskTime] = useState('');
    const [reminderLeadTime, setReminderLeadTime] = useState('5');
    const [reminderType, setReminderType] = useState<ReminderType>('notification');
    const [reminderCount, setReminderCount] = useState('1');
    const [reminderInterval, setReminderInterval] = useState('1');
    const [mounted, setMounted] = useState(false);
    
    const { toast } = useToast();
    const { user, firestore } = useFirebase();
    const router = useRouter();
    const { setNoteFromTask } = useLifeSyncStore();

    useEffect(() => {
        setMounted(true);
        setDate(new Date());
    }, []);

    const tasksCollectionRef = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'users', user.uid, 'tasks');
    }, [firestore, user]);
    
    const { data: tasks = [], isLoading } = useCollection<Task>(tasksCollectionRef);

    useEffect(() => {
        // Clear all existing timeouts when component unmounts or tasks change
        return () => {
            taskTimeouts.forEach(timeouts => timeouts.forEach(clearTimeout));
            taskTimeouts.clear();
        };
    }, []);

    useEffect(() => {
        // When tasks are loaded from Firestore, schedule notifications for them
        if (tasks) {
            tasks.forEach(scheduleNotificationsForTask);
        }
    }, [tasks]);


    const dailyTasks = useMemo(() => {
        if (!date || !tasks) return [];
        const selectedDateStr = format(date, 'yyyy-MM-dd');
        return tasks.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === selectedDateStr).sort((a,b) => a.time.localeCompare(b.time));
    }, [tasks, date]);

    const tickerItems = useMemo(() => {
        if (!dailyTasks || dailyTasks.length === 0) return ["No tasks scheduled for today. Enjoy your day! 🌿"];
        return dailyTasks.map(t => `Upcoming: ${t.title} at ${t.time}`);
    }, [dailyTasks]);

    const scheduleNotificationsForTask = (task: Task) => {
        // Clear any existing timeouts for this task to prevent duplicates
        if (taskTimeouts.has(task.id)) {
            taskTimeouts.get(task.id)?.forEach(clearTimeout);
        }

        const [hours, minutes] = task.time.split(':').map(Number);
        const taskDateTime = task.date.toDate();
        taskDateTime.setHours(hours, minutes, 0, 0);

        const leadTimeMinutes = parseInt(task.reminderLeadTime, 10);
        const intervalMinutes = parseInt(task.reminderInterval, 10);
        const count = parseInt(task.reminderCount, 10);
        const now = new Date();
        const timeoutIds: NodeJS.Timeout[] = [];

        for (let i = 0; i < count; i++) {
            const reminderTime = new Date(taskDateTime.getTime() - (leadTimeMinutes * 60 * 1000) - (i * intervalMinutes * 60 * 1000));
            
            if (reminderTime < now) {
                console.log(`Reminder for task "${task.title}" is in the past. Not scheduling.`);
                continue;
            }

            const delay = reminderTime.getTime() - now.getTime();
            
            const timeoutId = setTimeout(() => {
                const isAlarm = task.reminderType === 'alarm';
                const title = isAlarm ? '⏰ Alarm' : '🗓️ Gentle Reminder';
                const body = `Hey, just a reminder about your plan: "${task.title}" 😊`;
                new Notification(title, {
                    body: body,
                    icon: '/logo.png',
                });
            }, delay);
            timeoutIds.push(timeoutId);
        }
        taskTimeouts.set(task.id, timeoutIds);
    }

    const handleAddTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !taskTitle || !taskTime || !tasksCollectionRef) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please provide a title and time for the task.',
            });
            return;
        }

        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission !== 'granted') {
             try {
                await requestNotificationPermission();
                if (Notification.permission !== 'granted') {
                    toast({
                        variant: 'destructive',
                        title: 'Permission Denied',
                        description: 'Notifications are required for reminders. Please enable them in your browser settings.',
                    });
                    return;
                }
            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error',
                    description: 'Could not set up notifications.',
                });
                return;
            }
        }
        
        const newTask: Omit<Task, 'id'> = {
            title: taskTitle,
            time: taskTime,
            date: Timestamp.fromDate(date),
            reminderLeadTime,
            reminderType,
            reminderCount,
            reminderInterval,
        };

        addDocumentNonBlocking(tasksCollectionRef, newTask);
        
        const originalTaskTitle = taskTitle;
        const originalDate = date;

        setTaskTitle('');
        setTaskTime('');
        toast({
            title: 'Task Added!',
            description: `"${originalTaskTitle}" has been scheduled for ${format(originalDate, 'PPP')} at ${taskTime}.`,
        });

        // Life-Sync Logic
        const lowerCaseTitle = originalTaskTitle.toLowerCase();
        
        // Note suggestion
        const noteKeywords = ['meeting', 'plan', 'discuss', 'prepare', 'agenda', 'trip', 'call', 'study'];
        if (noteKeywords.some(keyword => lowerCaseTitle.includes(keyword))) {
            let folderId = '';
            let content = '';
            if (lowerCaseTitle.includes('study')) {
                folderId = 'bible-study-notes';
            }
             if (lowerCaseTitle.includes('meeting')) {
                content = '# Agenda\n\n- \n\n# Talking Points\n\n- \n\n# Action Items\n\n- ';
            } else if (lowerCaseTitle.includes('trip')) {
                content = '# Itinerary\n\n- \n\n# Packing List\n\n- \n\n# Budget\n\n- ';
            }

            setTimeout(() => {
                 toast({
                    title: "Life-Sync Suggestion",
                    description: `Create a note for "${originalTaskTitle}"?`,
                    action: (
                        <ToastAction altText="Create Note" onClick={() => {
                            setNoteFromTask({ title: originalTaskTitle, folderId: folderId, content });
                            router.push('/lifestyle/notes');
                        }}>
                            Create
                        </ToastAction>
                    ),
                    duration: 10000,
                });
            }, 1000);
        }
        
        // Budget suggestion
        const budgetKeywords = ['buy', 'shopping', 'dinner', 'restaurant', 'travel', 'flight', 'hotel', 'market'];
        if (budgetKeywords.some(keyword => lowerCaseTitle.includes(keyword))) {
             setTimeout(() => {
                toast({
                    title: "Life-Sync Suggestion",
                    description: `This might involve an expense. Want to add it to your budget?`,
                    action: (
                        <ToastAction altText="Add to Budget" onClick={() => router.push(`/lifestyle/budgeting?date=${format(originalDate, 'yyyy-MM-dd')}`)}>
                            Go to Budget
                        </ToastAction>
                    ),
                    duration: 10000,
                });
            }, 1000);
        }
    };

    const handleDeleteTask = (taskId: string) => {
        if (!tasksCollectionRef) return;
        // Clear scheduled notifications
        if (taskTimeouts.has(taskId)) {
            taskTimeouts.get(taskId)?.forEach(clearTimeout);
            taskTimeouts.delete(taskId);
        }
        const docRef = doc(tasksCollectionRef, taskId);
        deleteDocumentNonBlocking(docRef);
        toast({
            title: 'Task Removed',
        })
    }

  if (!mounted) return null;

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 pb-24 space-y-8">
        <div className="-mx-4">
            <TickerTape items={tickerItems} variant="accent" />
        </div>

        <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
          <CalendarDays className="h-10 w-10" />
          Scheduler
        </h1>

        <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
                 <Card>
                    <CardHeader>
                        <CardTitle>Add a New Task</CardTitle>
                        <CardDescription>
                            Select a day, add your task, and set reminders.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddTask} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="task-title">Task Title</Label>
                                <Input 
                                    id="task-title" 
                                    placeholder="e.g., Meeting with client" 
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    disabled={!user}
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="task-time">Task Time</Label>
                                    <Input 
                                        id="task-time" 
                                        type="time" 
                                        value={taskTime}
                                        onChange={(e) => setTaskTime(e.target.value)}
                                        disabled={!user}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reminder">Remind Me Before</Label>
                                     <Select value={reminderLeadTime} onValueChange={setReminderLeadTime} disabled={!user}>
                                        <SelectTrigger id="reminder">
                                            <SelectValue placeholder="Set lead time" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5 minutes before</SelectItem>
                                            <SelectItem value="15">15 minutes before</SelectItem>
                                            <SelectItem value="30">30 minutes before</SelectItem>
                                            <SelectItem value="60">1 hour before</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            
                            <div className="space-y-4 rounded-md border p-4">
                                <Label>Reminder Settings</Label>
                                <div className="space-y-2">
                                    <Label className="text-sm font-normal">Reminder Type</Label>
                                    <RadioGroup value={reminderType} onValueChange={(v) => setReminderType(v as ReminderType)} className="flex items-center gap-4" disabled={!user}>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="notification" id="r-notification" />
                                            <Label htmlFor="r-notification" className="font-normal flex items-center gap-2"><Bell className="h-4 w-4" /> Notification</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="alarm" id="r-alarm" />
                                            <Label htmlFor="r-alarm" className="font-normal flex items-center gap-2"><AlarmClock className="h-4 w-4" /> Alarm</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="space-y-2">
                                        <Label htmlFor="reminder-count" className="text-sm font-normal">Number of Reminders</Label>
                                        <Select value={reminderCount} onValueChange={setReminderCount} disabled={!user}>
                                            <SelectTrigger id="reminder-count">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1</SelectItem>
                                                <SelectItem value="2">2</SelectItem>
                                                <SelectItem value="3">3</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="reminder-interval" className="text-sm font-normal">Interval Between</Label>
                                        <Select value={reminderInterval} onValueChange={setReminderInterval} disabled={!user || reminderCount === '1'}>
                                            <SelectTrigger id="reminder-interval">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1 minute</SelectItem>
                                                <SelectItem value="5">5 minutes</SelectItem>
                                                <SelectItem value="10">10 minutes</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>


                             <Button type="submit" disabled={!user}>
                                <PlusCircle className="mr-2 h-4 w-4" />
                                Add Task for {date ? format(date, 'MMM do') : '...'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Tasks for {date ? format(date, 'PPP') : '...'}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {isLoading && <p className="text-muted-foreground text-center py-8">Loading tasks...</p>}
                        {!isLoading && !user && <p className="text-muted-foreground text-center py-8">Please log in to see your tasks.</p>}
                        {!isLoading && user && dailyTasks.length === 0 ? (
                             <p className="text-muted-foreground text-center py-8">
                                No tasks scheduled for this day.
                            </p>
                        ) : (
                            <ul className="space-y-4">
                                {dailyTasks.map(task => (
                                    <li key={task.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <div>
                                            <p className="font-semibold">{task.title}</p>
                                            <p className="text-sm text-muted-foreground">
                                                At {task.time} &bull; Reminder: {task.reminderCount} {task.reminderType}(s), {task.reminderInterval} min apart
                                            </p>
                                        </div>
                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTask(task.id)}>
                                            <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive"/>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
            <div>
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border shadow-lg bg-card"
                    weekStartsOn={1}
                />
            </div>
        </div>
    </div>
  );
}

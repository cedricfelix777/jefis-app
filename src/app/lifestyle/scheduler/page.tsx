'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Bell, Trash2, AlarmClock, CalendarDays, History, Clock } from 'lucide-react';
import { useState, useMemo, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format, isBefore, startOfDay } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirebase, useCollection, useMemoFirebase, addDocumentNonBlocking, deleteDocumentNonBlocking } from '@/firebase';
import { collection, query, where, Timestamp, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { ToastAction } from '@/components/ui/toast';
import { useLifeSyncStore } from '@/lib/store';
import { TickerTape } from '@/components/ticker-tape';
import { cn } from '@/lib/utils';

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
        // Fallback to 'guest-user' for development/testing without login
        const uid = user?.uid || 'guest-user';
        if (!firestore) return null;
        return collection(firestore, 'users', uid, 'tasks');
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

    const historyTasks = useMemo(() => {
        if (!tasks) return [];
        const today = startOfDay(new Date());
        return tasks.filter(t => {
            if (!t.date) return false;
            return isBefore(startOfDay(t.date.toDate()), today);
        }).sort((a, b) => b.date.toMillis() - a.date.toMillis() || b.time.localeCompare(a.time));
    }, [tasks]);

    const tickerItems = useMemo(() => {
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const todayTasks = tasks.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === todayStr);
        if (todayTasks.length === 0) return ["No tasks scheduled for today. Enjoy your day! 🌿"];
        return todayTasks.map(t => `Upcoming: ${t.title} at ${t.time}`);
    }, [tasks]);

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
                continue;
            }

            const delay = reminderTime.getTime() - now.getTime();
            
            const timeoutId = setTimeout(() => {
                const isAlarm = task.reminderType === 'alarm';
                const title = isAlarm ? '⏰ Alarm' : '🗓️ Gentle Reminder';
                const body = `Hey, just a reminder about your plan: "${task.title}" 😊`;
                if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                    new Notification(title, {
                        body: body,
                        icon: '/logo.png',
                    });
                } else {
                    toast({ title, description: body });
                }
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

        // Only request permissions if we're on a secure context and the API is available
        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
             try {
                await requestNotificationPermission();
            } catch (error) {
                console.warn("Notification permission request failed", error);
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
            <div className="md:col-span-2 space-y-8">
                 <Card className="rounded-[2.5rem] shadow-lg border-primary/10 overflow-hidden">
                    <CardHeader className="bg-primary/5 pb-8">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Draft New Plan</CardTitle>
                        <CardDescription>
                            Select a day, add your task, and set reminders.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleAddTask} className="space-y-6">
                            <div className="space-y-2">
                                <Label htmlFor="task-title" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Task Title</Label>
                                <Input 
                                    id="task-title" 
                                    placeholder="e.g., Strategic Meeting" 
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="task-time" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Execution Time</Label>
                                    <Input 
                                        id="task-time" 
                                        type="time" 
                                        value={taskTime}
                                        onChange={(e) => setTaskTime(e.target.value)}
                                        className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reminder" className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Lead Time</Label>
                                     <Select value={reminderLeadTime} onValueChange={setReminderLeadTime}>
                                        <SelectTrigger id="reminder" className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold">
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
                            
                            <div className="space-y-4 rounded-3xl border border-dashed p-6 bg-muted/10">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Reminder Configuration</Label>
                                <div className="space-y-3">
                                    <Label className="text-xs font-bold uppercase opacity-60">Alert Style</Label>
                                    <RadioGroup value={reminderType} onValueChange={(v) => setReminderType(v as ReminderType)} className="flex items-center gap-6">
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="notification" id="r-notification" />
                                            <Label htmlFor="r-notification" className="font-bold flex items-center gap-2"><Bell className="h-4 w-4 text-blue-500" /> Gentle</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="alarm" id="r-alarm" />
                                            <Label htmlFor="r-alarm" className="font-bold flex items-center gap-2"><AlarmClock className="h-4 w-4 text-red-500" /> Alarm</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                                <div className="grid grid-cols-2 gap-4 pt-2">
                                     <div className="space-y-2">
                                        <Label htmlFor="reminder-count" className="text-[10px] font-bold uppercase opacity-40">Repeats</Label>
                                        <Select value={reminderCount} onValueChange={setReminderCount}>
                                            <SelectTrigger id="reminder-count" className="h-10 rounded-xl bg-background border-none shadow-sm font-bold">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1 Alert</SelectItem>
                                                <SelectItem value="2">2 Alerts</SelectItem>
                                                <SelectItem value="3">3 Alerts</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="reminder-interval" className="text-[10px] font-bold uppercase opacity-40">Interval</Label>
                                        <Select value={reminderInterval} onValueChange={setReminderInterval} disabled={reminderCount === '1'}>
                                            <SelectTrigger id="reminder-interval" className="h-10 rounded-xl bg-background border-none shadow-sm font-bold">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="1">1 min apart</SelectItem>
                                                <SelectItem value="5">5 min apart</SelectItem>
                                                <SelectItem value="10">10 min apart</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>


                             <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl">
                                <PlusCircle className="mr-2 h-5 w-5" />
                                Deploy Task for {date ? format(date, 'MMM do') : '...'}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                    <CardHeader className="bg-muted/30 border-b p-8">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center justify-between">
                            <span>Tasks for {date ? format(date, 'PPP') : '...'}</span>
                            <Badge variant="outline" className="rounded-full bg-background">{dailyTasks.length} Plans</Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {isLoading ? (
                            <div className="p-12 text-center">
                                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary opacity-20" />
                            </div>
                        ) : dailyTasks.length === 0 ? (
                             <div className="text-center py-20 bg-muted/5">
                                <CalendarDays className="h-12 w-12 mx-auto opacity-10 mb-4" />
                                <p className="text-sm font-bold italic text-muted-foreground">
                                    No tasks scheduled for this day.
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-muted/50">
                                {dailyTasks.map(task => (
                                    <div key={task.id} className="flex items-center justify-between p-6 hover:bg-muted/20 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                                <Clock className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg leading-tight">{task.title}</p>
                                                <div className="flex items-center gap-3 mt-1 text-[10px] font-black uppercase tracking-widest opacity-40">
                                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {task.time}</span>
                                                    <span className="flex items-center gap-1">
                                                        {task.reminderType === 'alarm' ? <AlarmClock className="h-3 w-3 text-red-500" /> : <Bell className="h-3 w-3 text-blue-500" />}
                                                        {task.reminderCount} Alert(s)
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/5" onClick={() => handleDeleteTask(task.id)}>
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* HISTORY SECTION */}
                <Card className="rounded-[2.5rem] border-none shadow-md bg-muted/20 overflow-hidden">
                    <CardHeader className="p-8 pb-4">
                        <CardTitle className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2 text-muted-foreground">
                            <History className="h-5 w-5" />
                            Schedule History
                        </CardTitle>
                        <CardDescription>Archive of previous ecosystem tasks.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {historyTasks.length > 0 ? (
                            <div className="divide-y divide-muted/20">
                                {historyTasks.slice(0, 5).map(task => (
                                    <div key={task.id} className="flex items-center justify-between p-6 opacity-60">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-muted flex items-center justify-center">
                                                <CalendarDays className="h-4 w-4" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-sm">{task.title}</p>
                                                <p className="text-[9px] font-black uppercase tracking-widest opacity-60">
                                                    {format(task.date.toDate(), 'MMM dd, yyyy')} • {task.time}
                                                </p>
                                            </div>
                                        </div>
                                        <CheckCircle2 className="h-4 w-4 text-green-600/50" />
                                    </div>
                                ))}
                                {historyTasks.length > 5 && (
                                    <div className="p-4 text-center">
                                        <Button variant="link" className="text-[10px] font-black uppercase tracking-widest opacity-40">View Full Archive</Button>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="py-12 text-center opacity-30 italic text-xs">No execution history recorded yet.</div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <div className="bg-card rounded-[2.5rem] border-2 border-primary/10 shadow-xl p-2">
                    <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-[2rem] w-full"
                        weekStartsOn={1}
                    />
                </div>
                
                <Card className="bg-primary text-white border-none rounded-[2rem] p-6 shadow-2xl">
                    <CardHeader className="p-0 mb-4">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                            <Sparkles className="h-5 w-5" /> Life-Sync AI
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4">
                        <p className="text-[11px] leading-relaxed font-medium italic opacity-90">
                            "Scheduling a 'Meeting' or 'Study' session? Estel will automatically prompt you to bridge these to your Notes or Budget."
                        </p>
                        <div className="h-px bg-white/20" />
                        <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase tracking-widest">Global Automation</span>
                            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black">ACTIVE</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}

function Loader2({ className }: { className?: string }) {
    return <svg className={cn("animate-spin", className)} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
}

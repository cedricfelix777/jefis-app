'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Bell, Trash2, AlarmClock, CalendarDays, History, Clock, Zap, Sparkles, Loader2 } from 'lucide-react';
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
        const uid = user?.uid || 'guest-user';
        if (!firestore) return null;
        return collection(firestore, 'users', uid, 'tasks');
    }, [firestore, user]);
    
    // Safety: Default to empty array
    const { data: tasks = [], isLoading } = useCollection<Task>(tasksCollectionRef);

    useEffect(() => {
        return () => {
            taskTimeouts.forEach(timeouts => timeouts.forEach(clearTimeout));
            taskTimeouts.clear();
        };
    }, []);

    useEffect(() => {
        if (tasks && Array.isArray(tasks)) {
            tasks.forEach(scheduleNotificationsForTask);
        }
    }, [tasks]);


    const dailyTasks = useMemo(() => {
        if (!date || !tasks || !Array.isArray(tasks)) return [];
        const selectedDateStr = format(date, 'yyyy-MM-dd');
        return tasks.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === selectedDateStr).sort((a,b) => a.time.localeCompare(b.time));
    }, [tasks, date]);

    const historyTasks = useMemo(() => {
        if (!tasks || !Array.isArray(tasks)) return [];
        const today = startOfDay(new Date());
        return tasks.filter(t => {
            if (!t.date) return false;
            return isBefore(startOfDay(t.date.toDate()), today);
        }).sort((a, b) => b.date.toMillis() - a.date.toMillis() || b.time.localeCompare(a.time));
    }, [tasks]);

    // Safety: Optional chaining and fallback to empty array
    const tickerItems = useMemo(() => {
        if (!tasks || !Array.isArray(tasks)) return ["Synchronizing schedule..."];
        const todayStr = format(new Date(), 'yyyy-MM-dd');
        const todayTasks = tasks?.filter(t => t.date && format(t.date.toDate(), 'yyyy-MM-dd') === todayStr) || [];
        
        if (todayTasks.length === 0) return ["No tasks scheduled for today. Enjoy your day! 🌿"];
        return todayTasks.map(t => `Upcoming: ${t.title} at ${t.time}`);
    }, [tasks]);

    const scheduleNotificationsForTask = (task: Task) => {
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
            
            if (reminderTime < now) continue;

            const delay = reminderTime.getTime() - now.getTime();
            const timeoutId = setTimeout(() => {
                const isAlarm = task.reminderType === 'alarm';
                const title = isAlarm ? '⏰ Alarm' : '🗓️ Gentle Reminder';
                const body = `Reminder: "${task.title}"`;
                if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
                    new Notification(title, { body, icon: '/logo.png' });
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
            toast({ variant: 'destructive', title: 'Missing Info' });
            return;
        }

        if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
             try { await requestNotificationPermission(); } catch (error) { console.warn(error); }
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
        setTaskTitle('');
        setTaskTime('');
        toast({ title: 'Task Logged' });
    };

    /**
     * MANUAL OPERATION: Manual Scan for Suggestions
     * Instead of automatic triggers, the user manually checks for note/budget bridges.
     */
    const handleManualSyncAudit = () => {
        if (!dailyTasks || dailyTasks.length === 0) {
            toast({ title: "Audit Complete", description: "No bridgeable tasks found for the selected day." });
            return;
        }

        let suggestionsFound = 0;
        dailyTasks.forEach(task => {
            const title = task.title.toLowerCase();
            
            // Note logic
            if (['meeting', 'plan', 'study', 'discuss'].some(k => title.includes(k))) {
                suggestionsFound++;
                toast({
                    title: "Bridge to Notes?",
                    description: `Create a workspace for "${task.title}"?`,
                    action: (
                        <ToastAction altText="Create" onClick={() => {
                            setNoteFromTask({ title: task.title, folderId: title.includes('study') ? 'bible-study-notes' : '', content: '' });
                            router.push('/lifestyle/notes');
                        }}>Create</ToastAction>
                    )
                });
            }

            // Budget logic
            if (['buy', 'pay', 'market', 'shopping', 'flight'].some(k => title.includes(k))) {
                suggestionsFound++;
                toast({
                    title: "Log Expense?",
                    description: `Link "${task.title}" to your financial ledger?`,
                    action: (
                        <ToastAction altText="Ledger" onClick={() => router.push(`/lifestyle/budgeting?date=${format(task.date.toDate(), 'yyyy-MM-dd')}`)}>Open Budget</ToastAction>
                    )
                });
            }
        });

        if (suggestionsFound === 0) {
            toast({ title: "Audit Complete", description: "All scheduled items are synchronized." });
        }
    };

    const handleDeleteTask = (taskId: string) => {
        if (!tasksCollectionRef) return;
        if (taskTimeouts.has(taskId)) {
            taskTimeouts.get(taskId)?.forEach(clearTimeout);
            taskTimeouts.delete(taskId);
        }
        deleteDocumentNonBlocking(doc(tasksCollectionRef, taskId));
        toast({ title: 'Removed' });
    }

  if (!mounted) return null;

  // Global Loading State Check
  if (isLoading && tasks.length === 0) {
      return (
          <div className="h-screen flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
              <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-40">Connecting to Timeline</p>
          </div>
      );
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4 pb-24 space-y-8 animate-in fade-in duration-500">
        <div className="-mx-4">
            <TickerTape items={tickerItems} variant="accent" />
        </div>

        <div className="flex justify-between items-center">
            <h1 className="text-4xl font-headline font-bold text-primary flex items-center gap-3">
              <CalendarDays className="h-10 w-10" />
              Scheduler
            </h1>
            <Button variant="outline" size="sm" className="rounded-full gap-2 border-primary/20 text-primary font-black uppercase tracking-tighter italic h-10 px-6" onClick={handleManualSyncAudit}>
                <Zap className="h-4 w-4" /> Sync Ecosystem
            </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
                 <Card className="rounded-[2.5rem] shadow-lg border-primary/10 overflow-hidden">
                    <CardHeader className="bg-primary/5 pb-8">
                        <CardTitle className="text-2xl font-black italic uppercase tracking-tighter">Draft New Plan</CardTitle>
                        <CardDescription>Select a coordinate on the map and define your task variables.</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleAddTask} className="space-y-6">
                            <div className="space-y-2">
                                <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Task Identification</Label>
                                <Input 
                                    placeholder="e.g., Strategic Board Review" 
                                    value={taskTitle}
                                    onChange={(e) => setTaskTitle(e.target.value)}
                                    className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"
                                />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Execution Time</Label>
                                    <Input 
                                        type="time" 
                                        value={taskTime}
                                        onChange={(e) => setTaskTime(e.target.value)}
                                        className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-black uppercase tracking-widest opacity-60 ml-1">Reminder Lead</Label>
                                     <Select value={reminderLeadTime} onValueChange={setReminderLeadTime}>
                                        <SelectTrigger className="h-12 rounded-2xl bg-muted/30 border-none shadow-inner font-bold"><SelectValue /></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5 mins prior</SelectItem>
                                            <SelectItem value="15">15 mins prior</SelectItem>
                                            <SelectItem value="60">1 hour prior</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>
                            
                            <div className="space-y-4 rounded-3xl border border-dashed p-6 bg-muted/10">
                                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Notification Protocol</Label>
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
                                <div className="grid grid-cols-2 gap-4">
                                     <div className="space-y-1">
                                        <Label className="text-[9px] font-bold uppercase opacity-40">Intensity</Label>
                                        <Select value={reminderCount} onValueChange={setReminderCount}>
                                            <SelectTrigger className="h-10 rounded-xl bg-background border-none shadow-sm font-bold"><SelectValue /></SelectTrigger>
                                            <SelectContent><SelectItem value="1">1 Alert</SelectItem><SelectItem value="3">3 Alerts</SelectItem></SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1">
                                        <Label className="text-[9px] font-bold uppercase opacity-40">Frequency</Label>
                                        <Select value={reminderInterval} onValueChange={setReminderInterval} disabled={reminderCount === '1'}>
                                            <SelectTrigger className="h-10 rounded-xl bg-background border-none shadow-sm font-bold"><SelectValue /></SelectTrigger>
                                            <SelectContent><SelectItem value="1">1 min gap</SelectItem><SelectItem value="5">5 min gap</SelectItem></SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                             <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-black uppercase italic tracking-widest shadow-xl">
                                <PlusCircle className="mr-2 h-5 w-5" />
                                Confirm Deployment
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="rounded-[2.5rem] border-none shadow-xl bg-card overflow-hidden">
                    <CardHeader className="bg-muted/30 border-b p-8">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center justify-between">
                            <span>Tasks for {date ? format(date, 'MMM do') : '...'}</span>
                            <span className="bg-background px-3 py-1 rounded-full text-[10px] font-black border uppercase">{dailyTasks?.length || 0} Entries</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {(!dailyTasks || dailyTasks.length === 0) ? (
                             <div className="text-center py-24 bg-muted/5 opacity-30">
                                <CalendarDays className="h-12 w-12 mx-auto mb-4" />
                                <p className="text-sm font-bold italic">Frequency Silent for this coordinate.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-muted/50">
                                {dailyTasks.map(task => (
                                    <div key={task.id} className="flex items-center justify-between p-6 hover:bg-muted/10 transition-colors group">
                                        <div className="flex items-center gap-4">
                                            <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-inner">
                                                <Clock className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg leading-tight">{task.title}</p>
                                                <div className="flex items-center gap-3 mt-1 text-[10px] font-black uppercase tracking-widest opacity-40">
                                                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {task.time}</span>
                                                    <span>{task.reminderType} Protocol</span>
                                                </div>
                                            </div>
                                        </div>
                                        <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-red-50" onClick={() => handleDeleteTask(task.id)}>
                                            <Trash2 className="h-5 w-5" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>

            <div className="space-y-6">
                <div className="bg-card rounded-[2.5rem] border-2 border-primary/10 shadow-xl p-2">
                    <Calendar mode="single" selected={date} onSelect={setDate} className="rounded-[2rem] w-full" weekStartsOn={1} />
                </div>
                
                <Card className="bg-primary text-white border-none rounded-[2rem] p-8 shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 transition-transform group-hover:scale-110"><Sparkles className="h-24 w-24" /></div>
                    <CardHeader className="p-0 mb-4 relative z-10">
                        <CardTitle className="text-xl font-black italic uppercase tracking-tighter flex items-center gap-2">
                            <Zap className="h-5 w-5" /> Manual Life-Sync
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 space-y-4 relative z-10">
                        <p className="text-[11px] leading-relaxed font-medium italic opacity-90">
                            "Manual Sync mode active. Use the button above to bridge your scheduled sessions to Notes or Budgets when needed."
                        </p>
                        <div className="pt-4 border-t border-white/20 flex items-center justify-between">
                            <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Verification Status</span>
                            <span className="bg-white/20 px-2 py-0.5 rounded-full text-[8px] font-black uppercase">User Control</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    </div>
  );
}

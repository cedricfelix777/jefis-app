'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Bell, Trash2, AlarmClock } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';

type ReminderType = 'notification' | 'alarm';

type Task = {
  id: string;
  title: string;
  time: string;
  date: Date;
  reminderLeadTime: string;
  reminderType: ReminderType;
  reminderCount: string;
  reminderInterval: string;
  timeoutIds: NodeJS.Timeout[];
};

export default function SchedulerPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [tasks, setTasks] = useState<Task[]>([]);
    const [taskTitle, setTaskTitle] = useState('');
    const [taskTime, setTaskTime] = useState('');
    const [reminderLeadTime, setReminderLeadTime] = useState('5'); // default to 5 minutes before
    const [reminderType, setReminderType] = useState<ReminderType>('notification');
    const [reminderCount, setReminderCount] = useState('1');
    const [reminderInterval, setReminderInterval] = useState('1');

    const { toast } = useToast();

    const dailyTasks = useMemo(() => {
        return tasks.filter(t => date && format(t.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')).sort((a,b) => a.time.localeCompare(b.time));
    }, [tasks, date]);

    const scheduleNotifications = (task: Omit<Task, 'id' | 'timeoutIds'>) => {
        const [hours, minutes] = task.time.split(':').map(Number);
        const taskDateTime = new Date(task.date);
        taskDateTime.setHours(hours, minutes, 0, 0);

        const leadTimeMinutes = parseInt(task.reminderLeadTime, 10);
        const intervalMinutes = parseInt(task.reminderInterval, 10);
        const count = parseInt(task.reminderCount, 10);
        const now = new Date();
        const timeoutIds: NodeJS.Timeout[] = [];

        for (let i = 0; i < count; i++) {
            const reminderTime = new Date(taskDateTime.getTime() - (leadTimeMinutes * 60 * 1000) - (i * intervalMinutes * 60 * 1000));
            
            if (reminderTime < now) {
                console.log(`Reminder ${i + 1} is in the past. Not scheduling.`);
                continue;
            }

            const delay = reminderTime.getTime() - now.getTime();
            
            const timeoutId = setTimeout(() => {
                const isAlarm = task.reminderType === 'alarm';
                new Notification(isAlarm ? 'Alarm Reminder' : 'Task Reminder', {
                    body: `Your task "${task.title}" is starting in about ${leadTimeMinutes} minutes.`,
                    icon: '/logo.png',
                    // In a real app, an alarm would play a sound.
                });
            }, delay);
            timeoutIds.push(timeoutId);
        }

        return timeoutIds;
    }

    const handleAddTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!date || !taskTitle || !taskTime) {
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
        
        const taskData = {
            title: taskTitle,
            time: taskTime,
            date: date,
            reminderLeadTime,
            reminderType,
            reminderCount,
            reminderInterval,
        };

        const timeoutIds = scheduleNotifications(taskData);
        
        const newTask: Task = {
            ...taskData,
            id: crypto.randomUUID(),
            timeoutIds,
        };

        setTasks(prev => [...prev, newTask]);
        setTaskTitle('');
        setTaskTime('');
        toast({
            title: 'Task Added!',
            description: `"${taskTitle}" has been scheduled for ${format(date, 'PPP')} at ${taskTime}.`,
        });
    };

    const handleDeleteTask = (taskId: string) => {
        const taskToDelete = tasks.find(t => t.id === taskId);
        if (taskToDelete && taskToDelete.timeoutIds) {
            taskToDelete.timeoutIds.forEach(clearTimeout);
        }
        setTasks(prev => prev.filter(t => t.id !== taskId));
        toast({
            title: 'Task Removed',
        })
    }

  return (
    <div className="container max-w-6xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold text-primary mb-8">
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
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="reminder">Remind Me Before</Label>
                                     <Select value={reminderLeadTime} onValueChange={setReminderLeadTime}>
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
                                    <RadioGroup value={reminderType} onValueChange={(v) => setReminderType(v as ReminderType)} className="flex items-center gap-4">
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
                                        <Select value={reminderCount} onValueChange={setReminderCount}>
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
                                        <Select value={reminderInterval} onValueChange={setReminderInterval} disabled={reminderCount === '1'}>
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


                             <Button type="submit">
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
                        {dailyTasks.length === 0 ? (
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
                    className="rounded-md border"
                    weekStartsOn={1}
                />
            </div>
        </div>
    </div>
  );
}

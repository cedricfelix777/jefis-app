'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle, Bell, Trash2 } from 'lucide-react';
import { useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { requestNotificationPermission } from '@/firebase/messaging';

type Task = {
  id: string;
  title: string;
  time: string;
  date: Date;
  reminder: string;
  timeoutId?: NodeJS.Timeout;
};

export default function SchedulerPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
    const [tasks, setTasks] = useState<Task[]>([]);
    const [taskTitle, setTaskTitle] = useState('');
    const [taskTime, setTaskTime] = useState('');
    const [reminder, setReminder] = useState('5'); // default to 5 minutes
    const { toast } = useToast();

    const dailyTasks = useMemo(() => {
        return tasks.filter(t => date && format(t.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')).sort((a,b) => a.time.localeCompare(b.time));
    }, [tasks, date]);

    const scheduleNotification = (task: Task) => {
        const [hours, minutes] = task.time.split(':').map(Number);
        const taskDateTime = new Date(task.date);
        taskDateTime.setHours(hours, minutes, 0, 0);

        const reminderMinutes = parseInt(task.reminder, 10);
        const reminderTime = new Date(taskDateTime.getTime() - reminderMinutes * 60 * 1000);

        const now = new Date();
        if (reminderTime < now) {
            console.log('Reminder time is in the past. Not scheduling.');
            return undefined;
        }

        const delay = reminderTime.getTime() - now.getTime();

        const timeoutId = setTimeout(() => {
            new Notification('Task Reminder', {
                body: `Your task "${task.title}" is starting in ${reminderMinutes} minutes.`,
                icon: '/logo.png', // Make sure you have a logo here
            });
        }, delay);

        return timeoutId;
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
        
        const newTask: Task = {
            id: crypto.randomUUID(),
            title: taskTitle,
            time: taskTime,
            date: date,
            reminder: reminder,
        };

        const timeoutId = scheduleNotification(newTask);
        newTask.timeoutId = timeoutId;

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
        if (taskToDelete && taskToDelete.timeoutId) {
            clearTimeout(taskToDelete.timeoutId);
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
                            Select a day, add your task, and set a reminder.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleAddTask} className="space-y-4">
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
                                    <Label htmlFor="reminder">Reminder</Label>
                                     <Select value={reminder} onValueChange={setReminder}>
                                        <SelectTrigger id="reminder">
                                            <SelectValue placeholder="Set a reminder" />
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
                                                At {task.time} (Reminder: {task.reminder} min before)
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

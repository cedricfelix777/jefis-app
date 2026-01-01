'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PlusCircle } from 'lucide-react';
import { useState } from 'react';


export default function SchedulerPage() {
    const [date, setDate] = useState<Date | undefined>(new Date());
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
                            Select a day and add your tasks. This feature is under construction.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="task-title">Task Title</Label>
                            <Input id="task-title" placeholder="e.g., Meeting with client" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="task-time">Task Time</Label>
                            <Input id="task-time" type="time" />
                        </div>
                         <Button disabled>
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Add Task for {date ? date.toLocaleDateString() : '...'}
                        </Button>
                    </CardContent>
                </Card>
                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Upcoming Tasks</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground text-center py-8">
                            Your tasks for the selected day will appear here.
                        </p>
                    </CardContent>
                </Card>
            </div>
            <div>
                <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border"
                />
            </div>
        </div>
    </div>
  );
}

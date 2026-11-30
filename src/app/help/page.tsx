"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export default function HelpPage() {
    return (
        <div className="container max-w-2xl mx-auto py-12 px-4 pb-24">
            <h1 className="text-4xl font-headline font-bold mb-8 text-primary">Help & Support</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>Contact Us</CardTitle>
                    <CardDescription>
                        Have a question or need to report an issue? Fill out the form below and our team will get back to you as soon as possible.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form className="space-y-4">
                        <div>
                            <Label htmlFor="name">Your Name</Label>
                            <Input id="name" placeholder="John Doe" className="mt-2" />
                        </div>
                        <div>
                            <Label htmlFor="email">Your Email</Label>
                            <Input id="email" type="email" placeholder="you@example.com" className="mt-2" />
                        </div>
                        <div>
                            <Label htmlFor="message">Your Message</Label>
                            <Textarea id="message" placeholder="Please describe your issue or question..." className="mt-2" rows={5} />
                        </div>
                        <Button type="submit">Submit Feedback</Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

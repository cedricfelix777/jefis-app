
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MessagesSquare } from "lucide-react";

export default function MessagesPage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">My Messages</h1>
        <Card>
            <CardHeader>
                <CardTitle>Conversations</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-center py-20 text-muted-foreground">
                    <MessagesSquare className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No messages yet</h3>
                    <p className="mt-2 text-sm">
                        When you start a conversation with a seller, it will appear here.
                    </p>
                </div>
            </CardContent>
        </Card>
      </div>
    );
}

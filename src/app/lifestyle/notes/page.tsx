
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText } from "lucide-react";

export default function NotesPage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">My Notes</h1>
        <Card>
            <CardHeader>
                <CardTitle>Your Notes</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-center py-20 text-muted-foreground">
                    <FileText className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Notes Created</h3>
                    <p className="mt-2 text-sm">
                        This feature is coming soon! You will be able to create and manage your notes here.
                    </p>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

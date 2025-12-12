
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PhoneMissed } from "lucide-react";

export default function CallsPage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">Calls</h1>
        <Card>
            <CardHeader>
                <CardTitle>Call History</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-center py-20 text-muted-foreground">
                    <PhoneMissed className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">No Call History</h3>
                    <p className="mt-2 text-sm">
                        Your calls will appear here. This feature is coming soon!
                    </p>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

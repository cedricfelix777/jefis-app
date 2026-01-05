
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function SocializePage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">Socialize</h1>
        <Card>
            <CardHeader>
                <CardTitle>Community Feed</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-center py-20 text-muted-foreground">
                    <Users className="mx-auto h-12 w-12" />
                    <h3 className="mt-4 text-lg font-semibold">Nothing to see here yet!</h3>
                    <p className="mt-2 text-sm">
                        When people share social posts, they will appear here.
                    </p>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

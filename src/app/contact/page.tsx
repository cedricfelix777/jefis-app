import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone, User } from "lucide-react";

export default function ContactPage() {
    return (
      <div className="container max-w-4xl mx-auto py-12 px-4 pb-24">
        <h1 className="text-4xl font-headline font-bold mb-8 text-primary">My Contact</h1>
        <Card>
            <CardHeader>
                <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                    <User className="h-5 w-5 text-muted-foreground" />
                    <span>Jane Doe (Example User)</span>
                </div>
                <div className="flex items-center gap-4">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                    <a href="mailto:jane.doe@example.com" className="hover:underline">jane.doe@example.com</a>
                </div>
                <div className="flex items-center gap-4">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                    <span>+254 700 123 456</span>
                </div>
            </CardContent>
        </Card>
      </div>
    );
  }

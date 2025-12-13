import { Chatbot } from "@/components/chatbot";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChatbotPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
        <Card className="mb-8 bg-card/50">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Web Search</CardTitle>
                <CardDescription>
                Use this page to quickly search the web for information, products, and more, powered by Google.
                </CardDescription>
            </CardHeader>
        </Card>
      <Chatbot />
    </div>
  );
}

    
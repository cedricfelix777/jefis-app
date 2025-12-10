import { Chatbot } from "@/components/chatbot";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChatbotPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
        <Card className="mb-8 bg-card/50">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Simu Ze2 AI Assistant</CardTitle>
                <CardDescription>
                    Ask me anything about phone models, storage, or what phone might be right for you. I can help you find the perfect device!
                </CardDescription>
            </CardHeader>
        </Card>
      <Chatbot />
    </div>
  );
}

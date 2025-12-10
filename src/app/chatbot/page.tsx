import { Chatbot } from "@/components/chatbot";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function ChatbotPage() {
  return (
    <div className="container mx-auto max-w-3xl py-8 px-4">
        <Card className="mb-8 bg-card/50">
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Estel - Your AI Assistant</CardTitle>
                <CardDescription>
                Hi! I'm Estel. As an AI powered by Google, I can help you find the perfect product. Ask me about models, storage, or for a recommendation!
                </CardDescription>
            </CardHeader>
        </Card>
      <Chatbot />
    </div>
  );
}

    
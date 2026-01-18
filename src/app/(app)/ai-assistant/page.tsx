import { ChatInterface } from '@/components/ai/chat-interface';

export default function AIAssistantPage() {
  return (
    <div className="h-full flex flex-col">
        <h1 className="text-3xl font-bold mb-6">AI Study Assistant</h1>
        <div className="flex-1 overflow-hidden">
            <ChatInterface />
        </div>
    </div>
  );
}


"use client";

import { useState, useRef, useEffect } from 'react';
import { Bot, User, CornerDownLeft, Loader2, Mic, Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUser } from '@/firebase';
import { answerQuestionsOnStudyMaterial } from '@/ai/flows/ai-answer-questions-on-study-material';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type Message = {
    role: 'user' | 'assistant';
    content: string;
    source?: string;
};

export function ChatInterface() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(() => {
    if (messages.length === 0 && user) {
        setMessages([
            { role: 'assistant', content: `Hi ${user.displayName?.split(' ')[0] || 'there'}! I'm your AI Study Assistant. I can help with questions, summaries, and more.`}
        ])
    }
  }, [user, messages.length]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);


  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages: Message[] = [...messages, { role: 'user', content: input }];
    setMessages(newMessages);
    const currentInput = input;
    setInput('');
    setIsLoading(true);
    
    try {
        const result = await answerQuestionsOnStudyMaterial({ 
            studyMaterial: 'No specific material provided for this question.',
            question: currentInput,
            isImage: false 
        });
        setMessages(prev => [...prev, { role: 'assistant', content: result.answer, source: 'Context from your knowledge base.' }]);
    } catch (error) {
        console.error("Q&A error:", error);
        toast({ title: "Error", description: "Failed to get an answer.", variant: 'destructive' });
        setMessages(newMessages); // Revert to messages before the error
    } finally {
        setIsLoading(false);
    }
  };

  const handleVoiceInput = () => {
    toast({
        title: 'Coming Soon!',
        description: 'Voice input is a planned feature.',
    });
  };

  return (
    <div className="flex flex-col h-full bg-card p-4 rounded-lg shadow-sm">
        <div className="flex-1 overflow-y-auto pr-4 space-y-6">
            {messages.map((msg, index) => (
                <div key={index} className={cn("flex items-start gap-3", msg.role === 'user' ? 'justify-end' : '')}>
                    {msg.role === 'assistant' && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary shrink-0"><Bot className="h-5 w-5"/></div>}
                    <div className="flex flex-col gap-1">
                        <div className={cn("rounded-lg p-3 max-w-lg", 
                            msg.role === 'user' 
                                ? 'bg-background border border-border' 
                                : 'bg-primary/10'
                        )}>
                            <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        </div>
                        {msg.source && <p className="text-xs text-muted-foreground ml-2">{msg.source}</p>}
                    </div>
                     {msg.role === 'user' && <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground shrink-0"><User className="h-5 w-5"/></div>}
                </div>
            ))}
             {isLoading && (
                <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/20 text-primary shrink-0"><Bot className="h-5 w-5"/></div>
                    <div className="rounded-lg p-3 bg-primary/10 flex items-center">
                        <Loader2 className="h-5 w-5 animate-spin text-primary" />
                    </div>
                </div>
            )}
            <div ref={messagesEndRef} />
        </div>
        <div className="mt-4 shrink-0">
             <form onSubmit={handleSendMessage} className="relative">
                <div className="relative flex items-center rounded-lg bg-primary p-2">
                    <Button type="button" variant="ghost" size="icon" className="text-primary-foreground/80 hover:bg-primary/80 hover:text-primary-foreground" onClick={handleVoiceInput}>
                        <Mic className="h-5 w-5" />
                    </Button>
                    <Input
                        placeholder="Type your question..."
                        className="flex-1 bg-transparent border-0 text-primary-foreground placeholder:text-primary-foreground/60 focus-visible:ring-0 focus-visible:ring-offset-0"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        disabled={isLoading}
                    />
                    <Button type="submit" variant="ghost" size="icon" className="text-primary-foreground/80 hover:bg-primary/80 hover:text-primary-foreground" disabled={isLoading}>
                        <Send className="h-5 w-5" />
                    </Button>
                </div>
             </form>
             <div className="flex items-center gap-2 mt-2 ml-2">
                <div className="h-2 w-2 rounded-full bg-primary"></div>
                <button className="text-xs text-muted-foreground hover:text-primary transition-colors">Reference Personal Library</button>
             </div>
        </div>
    </div>
  );
}

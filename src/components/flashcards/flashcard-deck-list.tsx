
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { FlashcardSet } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { PlusCircle, Search } from 'lucide-react';
import { Progress } from '../ui/progress';
import { Atom, BookOpen, Calculator, Landmark, CaseUpper, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CreateDeckDialog } from './create-deck-dialog';
import { useFlashcardSets } from '@/hooks/useFlashcardSets';
import { useUser, useFirestore } from '@/firebase';
import { addFlashcardSet } from '@/lib/firestore-actions';
import { Skeleton } from '../ui/skeleton';

const iconMap: Record<string, React.ElementType> = {
    atom: Atom,
    book: BookOpen,
    calculator: Calculator,
    landmark: Landmark,
    caseupper: CaseUpper,
    filetext: FileText,
};

function FlashcardSetCard({ set, cardCount, progress }: { set: FlashcardSet, cardCount: number, progress: number }) {
    const router = useRouter();
    const Icon = iconMap[set.icon] || FileText;

    const handleStudy = () => {
        router.push(`/study-tools/flashcards/${set.id}`);
    }

    return (
        <Card className="flex flex-col transition-all">
            <CardHeader>
                <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                        <Icon className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <div>
                        <CardTitle className="text-base">{set.name}</CardTitle>
                        <CardDescription>{cardCount} cards</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="flex-1">
                <Progress value={progress} />
            </CardContent>
            <CardFooter>
                <Button className="w-full" onClick={handleStudy}>Study Now</Button>
            </CardFooter>
        </Card>
    );
}

const CreateDeckFormSchema = z.object({
  name: z.string().min(3, "Deck name must be at least 3 characters."),
  description: z.string().optional(),
});


export function FlashcardDeckList() {
    const { flashcardSets, isLoading } = useFlashcardSets();
    const { user } = useUser();
    const firestore = useFirestore();
    const [searchTerm, setSearchTerm] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const router = useRouter();

    const filteredSets = (flashcardSets || []).filter(set => 
        set.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleCreateDeck = async (data: Omit<FlashcardSet, 'id' | 'userId'>) => {
        if (!user || !firestore) return;
        
        const newDeckData = {
          ...data,
          icon: 'filetext', // default icon
          courseId: 'general', // default course
        };

        try {
            const docRef = await addFlashcardSet(firestore, user.uid, newDeckData);
            if (docRef) {
                router.push(`/study-tools/flashcards/${docRef.id}`);
            }
        } catch (error) {
            console.error("Error creating deck: ", error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-4 md:items-center">
                <h1 className="text-3xl font-bold">Flashcards</h1>
                <div className="flex-1 relative">
                     <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search decks..." 
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="flex gap-2">
                    <Button onClick={() => setOpenDialog(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create New Deck
                    </Button>
                </div>
            </div>
            {isLoading ? (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({length: 4}).map((_, i) => <Skeleton key={i} className="h-48 w-full" />)}
                </div>
            ) : (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredSets.map(set => (
                        <div key={set.id}>
                            {/* Card count and progress are placeholders for now */}
                            <FlashcardSetCard set={set} cardCount={0} progress={0}/>
                        </div>
                    ))}
                </div>
            )}
            {!isLoading && filteredSets.length === 0 && (
                <div className="text-center py-10 border-2 border-dashed rounded-lg col-span-full">
                    <h3 className="text-lg font-semibold">No flashcard decks yet</h3>
                    <p className="text-sm text-muted-foreground">Create your first deck to start studying!</p>
                </div>
            )}
            <CreateDeckDialog open={openDialog} onOpenChange={setOpenDialog} onSave={handleCreateDeck} />
        </div>
    );
}

import { z } from 'zod';

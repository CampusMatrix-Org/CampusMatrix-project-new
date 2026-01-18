'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser, useFirestore } from '@/firebase';
import { useFlashcardSets } from '@/hooks/useFlashcardSets';
import { useFlashcards } from '@/hooks/useFlashcards';
import { addFlashcard, updateFlashcard, deleteFlashcard } from '@/lib/firestore-actions';
import { Flashcard } from '@/lib/types';
import { ArrowLeft, PlusCircle, FlipHorizontal, Trash2, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AnimatePresence, motion } from 'framer-motion';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


function FlashcardViewer({ card }: { card: Flashcard }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div className="perspective-1000 w-full h-64">
      <motion.div
        className="relative w-full h-full transform-style-3d"
        initial={false}
        animate={isFlipped ? 'back' : 'front'}
        variants={{ front: { rotateY: 0 }, back: { rotateY: 180 } }}
        transition={{ duration: 0.5 }}
        onClick={() => setIsFlipped(!isFlipped)}
      >
        {/* Front of the card */}
        <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-6 bg-card border rounded-lg">
          <p className="text-xl text-center">{card.front}</p>
        </div>
        {/* Back of the card */}
        <div className="absolute w-full h-full backface-hidden flex items-center justify-center p-6 bg-card border rounded-lg transform-rotate-y-180">
          <p className="text-xl text-center">{card.back}</p>
        </div>
      </motion.div>
    </div>
  );
}

function AddFlashcardForm({ onAddCard }: { onAddCard: (front: string, back: string) => void }) {
    const [front, setFront] = useState('');
    const [back, setBack] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (front.trim() && back.trim()) {
            onAddCard(front, back);
            setFront('');
            setBack('');
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Add a New Card</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="front">Front</Label>
                        <Textarea id="front" value={front} onChange={e => setFront(e.target.value)} placeholder="Enter question or term..." />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="back">Back</Label>
                        <Textarea id="back" value={back} onChange={e => setBack(e.target.value)} placeholder="Enter answer or definition..." />
                    </div>
                    <Button type="submit" className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Card
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}

function EditFlashcardDialog({ card, onSave }: { card: Flashcard; onSave: (cardId: string, front: string, back: string) => void }) {
    const [open, setOpen] = useState(false);
    const [front, setFront] = useState(card.front);
    const [back, setBack] = useState(card.back);

    const handleSave = () => {
        if (front.trim() && back.trim()) {
            onSave(card.id, front, back);
            setOpen(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Flashcard</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="edit-front">Front</Label>
                        <Textarea id="edit-front" value={front} onChange={e => setFront(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="edit-back">Back</Label>
                        <Textarea id="edit-back" value={back} onChange={e => setBack(e.target.value)} />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

function ManageCards({
  cards,
  onEditCard,
  onDeleteCard
}: {
  cards: Flashcard[],
  onEditCard: (cardId: string, front: string, back: string) => void,
  onDeleteCard: (cardId: string) => void
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manage Cards</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
          {cards.map(card => (
            <div key={card.id} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex-1 mr-4">
                <p className="font-medium truncate">{card.front}</p>
                <p className="text-sm text-muted-foreground truncate">{card.back}</p>
              </div>
              <div className="flex items-center">
                <EditFlashcardDialog card={card} onSave={onEditCard} />
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete this flashcard.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={() => onDeleteCard(card.id)}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
        {cards.length === 0 && <p className="text-center text-muted-foreground py-4">This deck has no cards yet.</p>}
      </CardContent>
    </Card>
  )
}

export default function FlashcardDeckPage() {
  const router = useRouter();
  const params = useParams();
  const deckId = Array.isArray(params.deckId) ? params.deckId[0] : params.deckId;

  const { user } = useUser();
  const firestore = useFirestore();

  const { flashcardSets, isLoading: isLoadingSets } = useFlashcardSets();
  const { flashcards, isLoading: isLoadingCards } = useFlashcards(deckId);
  
  const deck = flashcardSets?.find(d => d.id === deckId);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (isLoadingSets) {
    return <div className="space-y-6">
        <Skeleton className="h-10 w-1/2" />
        <div className="grid md:grid-cols-2 gap-8">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-80 w-full" />
        </div>
    </div>
  }

  if (!deck) {
    return <div>Deck not found</div>;
  }

  const handleAddCard = (front: string, back: string) => {
    if (!user || !firestore || !deckId) return;

    const newCardData = {
        flashcardSetId: deckId,
        front,
        back,
    };
    addFlashcard(firestore, user.uid, deckId, newCardData);
  }
  
  const handleEditCard = (cardId: string, front: string, back: string) => {
    if (!user || !firestore || !deckId) return;
    updateFlashcard(firestore, user.uid, deckId, cardId, { front, back });
  }

  const handleDeleteCard = (cardId: string) => {
    if (!user || !firestore || !deckId) return;
    deleteFlashcard(firestore, user.uid, deckId, cardId);
  }

  const currentCards = flashcards || [];
  const nextCard = () => setCurrentIndex(i => (i + 1) % currentCards.length);
  const prevCard = () => setCurrentIndex(i => (i - 1 + currentCards.length) % currentCards.length);

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.push('/study-tools/flashcards')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">{deck.name}</h1>
      </div>
      
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="space-y-6">
            <h2 className="text-xl font-semibold">Study Session</h2>
            {isLoadingCards ? <Skeleton className="h-64 w-full" /> : currentCards.length > 0 ? (
                <div className="space-y-4">
                    <FlashcardViewer card={currentCards[currentIndex]} />
                     <div className="flex items-center justify-between">
                        <p className="text-sm text-muted-foreground">Card {currentIndex + 1} of {currentCards.length}</p>
                         <div className="flex items-center gap-2">
                             <Button variant="outline" onClick={prevCard}>Previous</Button>
                             <Button variant="outline" onClick={nextCard}>Next</Button>
                        </div>
                    </div>
                    <p className="text-center text-sm text-muted-foreground flex items-center justify-center gap-2"><FlipHorizontal className="h-4 w-4" /> Click card to flip</p>
                </div>
            ) : (
                <Card className="h-64 flex flex-col items-center justify-center text-center p-6">
                    <CardTitle>Deck is Empty</CardTitle>
                    <p className="text-muted-foreground mt-2">Add a card to start studying!</p>
                </Card>
            )}
        </div>
        <div className="space-y-6">
            <AddFlashcardForm onAddCard={handleAddCard} />
        </div>
      </div>
      <div className="space-y-6">
        <ManageCards cards={currentCards} onEditCard={handleEditCard} onDeleteCard={handleDeleteCard} />
      </div>
    </div>
  );
}


'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { University, ClipboardCheck, Calendar, Lightbulb } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LandingPage() {
  const router = useRouter();
  
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="flex h-20 items-center justify-between px-4 md:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <University className="h-6 w-6 text-primary" />
          <span className="text-xl">CampusMatrix</span>
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex">
          <Link href="#" className="text-muted-foreground transition-colors hover:text-foreground">
            About
          </Link>
          <Link href="#" className="text-muted-foreground transition-colors hover:text-foreground">
            Contact
          </Link>
          <Link href="#" className="text-muted-foreground transition-colors hover:text-foreground">
            Privacy
          </Link>
        </nav>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center text-center">
        <div className="container px-4 md:px-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl">
              Your All-in-One University Hub
            </h1>
            <p className="text-lg text-muted-foreground">
              Simplify your academic life with smart tools and personalized support.
            </p>
            <div className="grid grid-cols-1 gap-8 py-12 sm:grid-cols-3">
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <ClipboardCheck className="h-8 w-8" />
                </div>
                <h3 className="font-semibold">Tasks</h3>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Calendar className="h-8 w-8" />
                </div>
                <h3 className="font-semibold">Schedule</h3>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Lightbulb className="h-8 w-8" />
                </div>
                <h3 className="font-semibold">AI Assistant</h3>
              </div>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button size="lg" onClick={() => router.push('/signup')}>
                Sign Up
              </Button>
              <Button size="lg" variant="outline" onClick={() => router.push('/login')}>
                Login
              </Button>
            </div>
          </div>
        </div>
      </main>
      <footer className="flex w-full shrink-0 flex-col items-center justify-center gap-2 px-4 py-6 sm:flex-row md:px-6">
        <p className="text-xs text-muted-foreground">&copy; 2024 CampusMatrix. All rights reserved.</p>
      </footer>
    </div>
  );
}

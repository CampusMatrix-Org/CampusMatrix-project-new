'use client';
import React, { useEffect, useState } from 'react';
import { AppSidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { PomodoroProvider } from '@/context/PomodoroContext';
import { HeaderTimer } from '@/components/pomodoro/header-timer';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [greeting, setGreeting] = useState('');
  const { user, isUserLoading } = useUser();
  const [userName, setUserName] = useState('User');

  useEffect(() => {
    const hours = new Date().getHours();
    if (hours < 12) {
      setGreeting('Good morning');
    } else if (hours < 18) {
      setGreeting('Good afternoon');
    } else {
      setGreeting('Good evening');
    }
  }, []);

  useEffect(() => {
    if (!isUserLoading) {
      if (user) {
        setUserName(user.displayName?.split(' ')[0] || 'User');
      } else {
        // If no user is logged in, you might want to redirect
        // or handle it differently. For now, we'll just show 'User'.
        setUserName('User');
        router.push('/login');
      }
    }
  }, [user, isUserLoading, router]);

  return (
    <PomodoroProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex flex-1 flex-col sm:pl-64">
          <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b bg-background px-8">
              <h1 className="text-2xl text-muted-foreground">
                  {greeting}, <span className="font-semibold text-foreground">{isUserLoading ? '...' : userName}</span>
              </h1>
              <div className="flex items-center gap-4">
                <HeaderTimer />
                <Header />
              </div>
          </header>
          <main className="flex-1 p-8">
            {children}
          </main>
        </div>
      </div>
    </PomodoroProvider>
  );
}

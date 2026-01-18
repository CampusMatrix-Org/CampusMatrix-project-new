
'use client';

import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { University } from 'lucide-react';
import Link from 'next/link';
import { useAuth } from '@/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const emailSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
});

type Step = 'enter-email' | 'check-email';

const steps = [
  { id: 'enter-email', name: 'Enter Email', number: 1 },
  { id: 'check-email', name: 'Check Email', number: 2 },
];

export default function ForgotPasswordPage() {
  const [currentStep, setCurrentStep] = useState<Step>('enter-email');
  const [email, setEmail] = useState('');
  const auth = useAuth();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: {
      email: '',
    },
  });

  async function onSubmit(values: z.infer<typeof emailSchema>) {
    if (!auth) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Authentication service is not available. Please try again later.',
        });
        return;
    }
    try {
      await sendPasswordResetEmail(auth, values.email);
      setEmail(values.email);
      setCurrentStep('check-email');
      toast({
        title: 'Reset Link Sent',
        description: `A password reset link has been sent to ${values.email}.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not send password reset email. Please check the address and try again.',
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/40 p-4">
      <div className="mb-8 flex items-center gap-2 text-2xl font-semibold">
        <University className="h-7 w-7 text-primary" />
        <span>CampusMatrix</span>
      </div>
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <CardTitle className="text-center text-4xl font-bold">Reset Your Password</CardTitle>
          <div className="mx-auto mt-6 flex w-full max-w-md items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={cn(
                      'flex h-8 w-8 items-center justify-center rounded-full font-bold',
                      currentStep === step.id || (currentStep === 'check-email' && step.id === 'enter-email')
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    )}
                  >
                    {step.number}
                  </div>
                  <p
                    className={cn(
                      'text-sm font-medium',
                      currentStep === step.id ? 'text-primary' : 'text-muted-foreground'
                    )}
                  >
                    {step.name}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 -mt-6 h-px bg-border" />
                )}
              </React.Fragment>
            ))}
          </div>
        </CardHeader>
        <CardContent className="mt-8">
          {currentStep === 'enter-email' && (
            <div className="mx-auto max-w-sm">
              <h3 className="mb-4 text-center text-xl font-semibold">1. Enter Your Email</h3>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="studentemail@campus.edu" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full" disabled={form.formState.isSubmitting || !auth}>
                    {form.formState.isSubmitting ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                </form>
              </Form>
            </div>
          )}

          {currentStep === 'check-email' && (
            <div className="mx-auto max-w-sm text-center">
              <h3 className="mb-4 text-xl font-semibold">2. Check Your Email</h3>
              <p className="text-muted-foreground">
                We've sent a password reset link to <span className="font-semibold text-foreground">{email}</span>.
                Please check your inbox and spam folder.
              </p>
              <Button onClick={() => setCurrentStep('enter-email')} className="mt-6 w-full" variant="outline">
                Back
              </Button>
               <p className="mt-4 text-xs text-muted-foreground">
                Didn't receive an email? <button onClick={() => onSubmit({email})} className="text-primary hover:underline" disabled={!auth}>Resend link</button>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      <div className="mt-6 text-center text-sm">
        Remembered your password?{' '}
        <Link href="/login" className="font-semibold text-primary underline-offset-4 hover:underline">
          Login
        </Link>
      </div>
    </div>
  );
}

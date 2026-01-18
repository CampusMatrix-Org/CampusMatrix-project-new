
'use client';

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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useUser, useFirestore, useDoc } from '@/firebase';
import { useEffect, useMemo } from 'react';
import { updateUser, UserUpdateData } from '@/lib/firestore-actions';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { Skeleton } from '@/components/ui/skeleton';
import { doc } from 'firebase/firestore';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';

const profileFormSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email(),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

const semesterSettingsSchema = z.object({
  semesterStartDate: z.date().optional(),
  semesterEndDate: z.date().optional(),
  dailyStudyHours: z.coerce.number().min(0, "Must be positive").max(24, "Cannot exceed 24 hours").optional(),
}).refine(data => {
    if (data.semesterStartDate && data.semesterEndDate) {
        return data.semesterEndDate > data.semesterStartDate;
    }
    return true;
}, {
    message: 'End date must be after start date',
    path: ['semesterEndDate'],
});

type SemesterFormValues = z.infer<typeof semesterSettingsSchema>;


export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemo(() => {
    if (!user || !firestore) return null;
    return doc(firestore, 'users', user.uid);
  }, [user, firestore]);
  const { data: userProfile, isLoading: isProfileLoading } = useDoc<any>(userDocRef);

  const profileForm = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
    },
  });

  const semesterForm = useForm<SemesterFormValues>({
    resolver: zodResolver(semesterSettingsSchema),
    defaultValues: {
        semesterStartDate: undefined,
        semesterEndDate: undefined,
        dailyStudyHours: undefined,
    }
  });

  useEffect(() => {
    if (user) {
      const nameParts = user.displayName?.split(' ') || ['', ''];
      profileForm.reset({
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: user.email || '',
      });
    }
  }, [user, profileForm]);

  useEffect(() => {
    if (userProfile) {
        semesterForm.reset({
            semesterStartDate: userProfile.semesterStartDate ? new Date(userProfile.semesterStartDate) : undefined,
            semesterEndDate: userProfile.semesterEndDate ? new Date(userProfile.semesterEndDate) : undefined,
            dailyStudyHours: userProfile.dailyStudyHours,
        });
    }
  }, [userProfile, semesterForm]);


  const onProfileSubmit = async (data: ProfileFormValues) => {
    if (!user || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not save profile. User not authenticated.',
      });
      return;
    }
    
    try {
        await updateProfile(user, {
            displayName: `${data.firstName} ${data.lastName}`.trim(),
        });
    
        await updateUser(firestore, user.uid, {
            firstName: data.firstName,
            lastName: data.lastName,
        });

        toast({
            title: 'Profile Updated',
            description: 'Your profile information has been saved.',
        });
    } catch (error) {
        console.error('Error updating profile:', error);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: 'There was a problem saving your profile.',
        });
    }
  };

  const onSemesterSubmit = async (data: SemesterFormValues) => {
    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not save settings. User not authenticated.' });
      return;
    }

    try {
        const updateData: UserUpdateData = {
            semesterStartDate: data.semesterStartDate?.toISOString(),
            semesterEndDate: data.semesterEndDate?.toISOString(),
            dailyStudyHours: data.dailyStudyHours,
        };
        await updateUser(firestore, user.uid, updateData);
        toast({ title: 'Semester Settings Updated', description: 'Your semester schedule settings have been saved.' });
    } catch (error) {
        console.error('Error updating semester settings:', error);
        toast({
            variant: 'destructive',
            title: 'Update Failed',
            description: 'There was a problem saving your semester settings.',
        });
    }
  };

  const isLoading = isUserLoading || isProfileLoading;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Profile & Settings</h1>
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>
            Update your personal details here. Your email address cannot be changed.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
            </div>
          ) : (
          <Form {...profileForm}>
            <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-4 max-w-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={profileForm.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={profileForm.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={profileForm.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl>
                      <Input {...field} disabled />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={profileForm.formState.isSubmitting}>
                {profileForm.formState.isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </form>
          </Form>
          )}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Semester Settings</CardTitle>
          <CardDescription>
            Configure your semester dates and study availability for automatic scheduling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
             <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
             </div>
          ) : (
          <Form {...semesterForm}>
            <form onSubmit={semesterForm.handleSubmit(onSemesterSubmit)} className="space-y-4 max-w-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={semesterForm.control}
                  name="semesterStartDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Semester Start Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            >
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={semesterForm.control}
                  name="semesterEndDate"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Semester End Date</FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant={"outline"}
                              className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                            >
                              {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={{ before: semesterForm.getValues('semesterStartDate') }} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={semesterForm.control}
                  name="dailyStudyHours"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Daily Available Study Time (hours)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          {...field}
                          value={field.value ?? ''}
                          onChange={event =>
                            field.onChange(
                              event.target.value === ''
                                ? undefined
                                : event.target.valueAsNumber
                            )
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button type="submit" disabled={semesterForm.formState.isSubmitting}>
                {semesterForm.formState.isSubmitting ? 'Saving...' : 'Save Semester Settings'}
              </Button>
            </form>
          </Form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

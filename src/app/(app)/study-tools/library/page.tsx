
'use client';

import { useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, Upload, FileText } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import Link from 'next/link';
import { Skeleton } from '@/components/ui/skeleton';
import { useLibraryFiles } from '@/hooks/useLibraryFiles';

export default function PersonalLibraryPage() {
  const { toast } = useToast();
  const { files: recentFiles, isLoading: filesLoading } = useLibraryFiles();

  const handleUploadClick = () => {
    toast({
        title: "Coming Soon!",
        description: "File upload functionality is under development.",
    });
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    // Firestore Timestamps have a toDate() method.
    if (timestamp.toDate) {
      return format(timestamp.toDate(), 'MMM d');
    }
    // Fallback for other date/string formats if needed, though toDate is standard.
    try {
      return format(new Date(timestamp), 'MMM d');
    } catch (e) {
      return 'Invalid Date';
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <h1 className="text-3xl font-bold">Personal Library</h1>
        <div className="relative ml-auto flex-1 md:grow-0">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search..."
            className="w-full rounded-lg bg-muted pl-8 md:w-[200px] lg:w-[336px]"
          />
        </div>
        <Button onClick={handleUploadClick}>
          <Upload className="mr-2 h-4 w-4" />
          Upload Materials
        </Button>
      </div>

      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Files</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {filesLoading && Array.from({ length: 5 }).map((_, i) => (
             <Card key={i}>
                <CardContent className="flex flex-col items-center justify-center p-6 h-48">
                    <Skeleton className="h-16 w-16 mb-4 rounded-lg" />
                    <Skeleton className="h-5 w-3/4 mb-2 rounded-md" />
                    <Skeleton className="h-4 w-1/2 rounded-md" />
                </CardContent>
            </Card>
          ))}
          {recentFiles && recentFiles.map(file => (
            <Link key={file.id} href={file.url} target="_blank" rel="noopener noreferrer">
                <Card className="cursor-pointer hover:border-primary transition-colors h-48">
                <CardContent className="flex flex-col items-center justify-center p-6 h-full">
                    <FileText className="h-16 w-16 text-muted-foreground/50 mb-4" />
                    <p className="font-semibold text-center truncate w-full">{file.name}</p>
                    {file.createdAt && <p className="text-sm text-muted-foreground">Uploaded: {formatDate(file.createdAt)}</p>}
                </CardContent>
                </Card>
            </Link>
          ))}
        </div>
         {!filesLoading && recentFiles?.length === 0 && (
            <div className="text-center py-10 border-2 border-dashed rounded-lg col-span-full">
                <h3 className="text-lg font-semibold">No files yet</h3>
                <p className="text-sm text-muted-foreground">Your uploaded study materials will appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
}


'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User as AuthUser } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { getUserById, type User } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Mail, User as UserIcon, Calendar, MapPin, BookText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

function ProfileSkeleton() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-12">
      <Card className="rounded-xl shadow-lg">
        <CardHeader className="items-center text-center">
          <Skeleton className="h-24 w-24 rounded-full" />
          <div className="mt-4 space-y-2">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-5 w-64" />
          </div>
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
          <div className="space-y-4">
             <Skeleton className="h-5 w-32" />
             <Skeleton className="h-5 w-full" />
             <Skeleton className="h-5 w-full" />
             <Skeleton className="h-5 w-3/4" />
          </div>
           <div className="space-y-4">
             <Skeleton className="h-5 w-32" />
             <Skeleton className="h-5 w-full" />
          </div>
        </CardContent>
         <CardFooter className="flex justify-end">
             <Skeleton className="h-10 w-32" />
         </CardFooter>
      </Card>
    </div>
  );
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setAuthUser(currentUser);
        try {
          const userData = await getUserById(currentUser.uid);
          if (userData) {
            setUser(userData);
          } else {
            setError('Could not find user profile data.');
          }
        } catch (err) {
          setError('Failed to fetch user data.');
          console.error(err);
        }
      } else {
        // Not logged in
        setUser(null);
        setAuthUser(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (isLoading) {
    return <ProfileSkeleton />;
  }

  if (!authUser) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 text-center">
        <p className="text-lg">You must be logged in to view this page.</p>
        <Button asChild className="mt-4">
            <Link href="/login">Login</Link>
        </Button>
      </div>
    );
  }

  if (error || !user) {
    return <div className="container mx-auto max-w-2xl px-4 py-8 text-center text-destructive">{error || "User data not found."}</div>;
  }
  
  const getDashboardHref = () => {
    if (user?.role === 'farmer') return '/farmer-dashboard';
    if (user?.role === 'admin') return '/admin';
    return '/dashboard';
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 md:px-6 md:py-12">
        <div className="text-center mb-12">
            <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">My Profile</h1>
            <p className="max-w-[900px] mx-auto text-muted-foreground md:text-xl/relaxed">
                View and manage your account details.
            </p>
        </div>
      <Card className="rounded-xl shadow-lg">
        <CardHeader className="items-center text-center p-6 bg-secondary/20">
          <Avatar className="h-24 w-24 border-4 border-background shadow-md">
            <AvatarImage src={authUser.photoURL ?? ''} alt={user.name} />
            <AvatarFallback className="text-3xl">{user.name?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="mt-4">
            <CardTitle className="text-3xl">{user.name}</CardTitle>
            <CardDescription className="flex items-center justify-center gap-2 mt-2">
              <Mail className="h-4 w-4" /> {user.email}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-4">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <div className="flex items-center gap-2">
                    <span className="font-semibold">Role:</span>
                    <Badge variant={user.role === 'farmer' ? 'default' : 'secondary'} className="capitalize">{user.role}</Badge>
                </div>
            </div>
             <div className="flex items-center gap-4">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <div>
                    <span className="font-semibold">Member since:</span>
                    <span className="ml-2 text-foreground/80">{new Date(user.createdAt.seconds * 1000).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
            </div>
             {user.role === 'farmer' && user.location && (
                 <div className="flex items-start gap-4">
                    <MapPin className="h-5 w-5 text-muted-foreground mt-1" />
                    <div>
                        <p className="font-semibold">Location:</p>
                        <p className="text-foreground/80">{user.location}</p>
                    </div>
                </div>
             )}
              {user.role === 'farmer' && user.story && (
                 <div className="flex items-start gap-4">
                    <BookText className="h-5 w-5 text-muted-foreground mt-1" />
                    <div>
                        <p className="font-semibold">My Story:</p>
                        <p className="text-foreground/80">{user.story}</p>
                    </div>
                </div>
             )}
        </CardContent>
        <CardFooter className="p-6 flex justify-between items-center bg-secondary/20">
            <Button variant="outline" asChild>
                <Link href={getDashboardHref()}>Back to Dashboard</Link>
            </Button>
             <Button>Edit Profile</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

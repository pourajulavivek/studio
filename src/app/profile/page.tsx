
'use client';

import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, updateProfile, type User as AuthUser } from 'firebase/auth';
import { auth, storage } from '@/lib/firebase';
import { getUserById, updateUser, type User, addUser } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Mail, User as UserIcon, Calendar, MapPin, BookText, Camera, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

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
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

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
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
      if (!event.target.files || event.target.files.length === 0 || !authUser) {
          return;
      }
      
      const file = event.target.files[0];
      const storageRef = ref(storage, `profile-pictures/${authUser.uid}`);
      
      setIsUploading(true);

      try {
          // Upload file
          await uploadBytes(storageRef, file);

          // Get download URL
          const downloadURL = await getDownloadURL(storageRef);

          // Update Firebase Auth profile
          await updateProfile(authUser, { photoURL: downloadURL });
          
          // Update Firestore user document
          await updateUser(authUser.uid, { imageUrl: downloadURL });

          // Update local state to re-render immediately
          setAuthUser({ ...authUser, photoURL: downloadURL });
          setUser(prev => prev ? { ...prev, imageUrl: downloadURL } : null);

          toast({
              title: 'Success!',
              description: 'Your profile photo has been updated.',
          });

      } catch (error) {
          console.error("Error uploading photo:", error);
          toast({
              title: 'Upload Failed',
              description: 'Could not update your profile photo. Please try again.',
              variant: 'destructive',
          });
      } finally {
          setIsUploading(false);
      }
  };
  
  const handleCreateProfile = async () => {
    if (!authUser) return;
    setIsCreatingProfile(true);

    try {
      const newUser: Omit<User, 'id'> = {
        uid: authUser.uid,
        email: authUser.email!,
        name: authUser.displayName || 'New User',
        role: 'adopter', // Default to adopter
        createdAt: new Date(),
        imageUrl: authUser.photoURL || '',
      };
      
      const createdUser = await addUser(newUser);
      setUser(createdUser);
      setError(null);

      toast({
        title: 'Profile Created!',
        description: 'Your profile has been successfully created.',
      });
    } catch (e) {
      toast({
        title: 'Error',
        description: 'Failed to create your profile. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsCreatingProfile(false);
    }
  };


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

  if (!user) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8 text-center">
        <Card className="rounded-xl shadow-lg">
          <CardHeader>
            <CardTitle>Welcome to AgriAdopt!</CardTitle>
            <CardDescription>
              We couldn't find your profile data, but it's easy to create one.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              It looks like your user account exists, but your profile details are missing.
              Click the button below to complete your registration.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={handleCreateProfile} disabled={isCreatingProfile} className="w-full">
              {isCreatingProfile ? <Loader2 className="mr-2 animate-spin" /> : null}
              Complete Your Profile
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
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
          <div className="relative">
            <Avatar className="h-24 w-24 border-4 border-background shadow-md">
              <AvatarImage src={user.imageUrl || authUser.photoURL || ''} alt={user.name} />
              <AvatarFallback className="text-3xl">{user.name?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
             <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden"
                accept="image/png, image/jpeg"
                disabled={isUploading}
            />
            <Button 
                variant="outline" 
                size="icon" 
                className="absolute bottom-0 right-0 rounded-full h-8 w-8 bg-background"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Camera className="h-4 w-4"/>}
            </Button>
          </div>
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
             <Button disabled>Edit Profile</Button>
        </CardFooter>
      </Card>
    </div>
  );
}

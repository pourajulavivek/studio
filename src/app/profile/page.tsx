
'use client';

import { useEffect, useState, useRef } from 'react';
import { onAuthStateChanged, updateProfile, type User as AuthUser } from 'firebase/auth';
import { auth, storage } from '@/lib/firebase';
import { getUserById, updateUser, type User, addUser } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Mail, User as UserIcon, Calendar, MapPin, BookText, Camera, Loader2, LocateFixed } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { geohashForLocation } from 'geofire-common';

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
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [story, setStory] = useState('');
  const [coords, setCoords] = useState<{ lat: number, lon: number} | null>(null);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setAuthUser(currentUser);
        try {
          const userData = await getUserById(currentUser.uid);
          if (userData) {
            setUser(userData);
            setName(userData.name);
            setLocation(userData.location || '');
            setStory(userData.story || '');
            if (userData.latitude && userData.longitude) {
              setCoords({ lat: userData.latitude, lon: userData.longitude });
            }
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

  const handleUseLocation = () => {
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCoords({ lat: latitude, lon: longitude });
        setLocation(`Lat: ${latitude.toFixed(4)}, Lon: ${longitude.toFixed(4)}`);
        setIsLocating(false);
        toast({
          title: "Location Fetched",
          description: "Your current location has been set. You can edit the name manually.",
        });
      },
      (error) => {
        setIsLocating(false);
        toast({
          title: "Location Error",
          description: "Could not retrieve your location. Please check your browser permissions.",
          variant: "destructive",
        });
      }
    );
  };

  const handleSaveChanges = async () => {
    if (!authUser || !user) return;
    setIsUploading(true); // Re-use isUploading state for general saving

    const updatedData: Partial<User> = { name, location };

    if (coords) {
      updatedData.latitude = coords.lat;
      updatedData.longitude = coords.lon;
      updatedData.geohash = geohashForLocation([coords.lat, coords.lon]);
    }

    if (user.role === 'farmer') {
      updatedData.story = story;
    }

    try {
      await updateUser(authUser.uid, updatedData);
      
      // Update local state
      setUser(prev => prev ? { ...prev, ...updatedData } : null);
      if (authUser.displayName !== name) {
        await updateProfile(authUser, { displayName: name });
      }
      
      toast({ title: 'Profile Updated!', description: 'Your changes have been saved.' });
      setIsEditing(false);
    } catch (error) {
      toast({ title: 'Update Failed', description: 'Could not save your changes.', variant: 'destructive'});
      console.error(error);
    } finally {
      setIsUploading(false);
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
              <AvatarImage src={user.imageUrl || ''} alt={user.name} />
              <AvatarFallback className="text-3xl">{name?.[0].toUpperCase()}</AvatarFallback>
            </Avatar>
             <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden"
                accept="image/png, image/jpeg"
                disabled={isUploading || isEditing}
            />
            <Button 
                variant="outline" 
                size="icon" 
                className="absolute bottom-0 right-0 rounded-full h-8 w-8 bg-background"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading || isEditing}
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Camera className="h-4 w-4"/>}
            </Button>
          </div>
          <div className="mt-4 w-full">
             {isEditing ? (
                 <div className="space-y-2">
                    <Label htmlFor="name" className="sr-only">Name</Label>
                    <Input id="name" value={name} onChange={e => setName(e.target.value)} className="text-3xl font-bold text-center h-auto p-1"/>
                 </div>
             ) : (
                <CardTitle className="text-3xl">{name}</CardTitle>
             )}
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
            
             <div className="flex items-start gap-4">
                <MapPin className="h-5 w-5 text-muted-foreground mt-1" />
                {isEditing ? (
                      <div className="w-full space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <div className="flex gap-2">
                          <Input id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Pune, Maharashtra" />
                          <Button variant="outline" size="icon" onClick={handleUseLocation} disabled={isLocating}>
                            {isLocating ? <Loader2 className="animate-spin h-4 w-4" /> : <LocateFixed className="h-4 w-4"/>}
                          </Button>
                        </div>
                      </div>
                ) : (
                      <div>
                        <p className="font-semibold">Location:</p>
                        <p className="text-foreground/80">{location || 'Not set'}</p>
                    </div>
                )}
            </div>

             {user.role === 'farmer' && (
                 <>
                     <div className="flex items-start gap-4">
                        <BookText className="h-5 w-5 text-muted-foreground mt-1" />
                        {isEditing ? (
                             <div className="w-full space-y-2">
                                <Label htmlFor="story">My Story</Label>
                                <Textarea id="story" value={story} onChange={e => setStory(e.target.value)} rows={4} />
                             </div>
                        ) : (
                             <div>
                                <p className="font-semibold">My Story:</p>
                                <p className="text-foreground/80">{story}</p>
                            </div>
                        )}
                    </div>
                 </>
             )}
        </CardContent>
        <CardFooter className="p-6 flex justify-between items-center bg-secondary/20">
            <Button variant="outline" asChild>
                <Link href={getDashboardHref()}>Back to Dashboard</Link>
            </Button>
            {isEditing ? (
                <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => setIsEditing(false)} disabled={isUploading}>Cancel</Button>
                    <Button onClick={handleSaveChanges} disabled={isUploading}>
                        {isUploading && <Loader2 className="mr-2 animate-spin"/>}
                        Save Changes
                    </Button>
                </div>
            ) : (
                <Button onClick={() => setIsEditing(true)}>Edit Profile</Button>
            )}
        </CardFooter>
      </Card>
    </div>
  );
}

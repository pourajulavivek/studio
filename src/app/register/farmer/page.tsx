
'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Leaf, Loader2 } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import type { FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { geohashForLocation } from 'geofire-common';


export default function FarmerRegistrationPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    if (password !== confirmPassword) {
        toast({
            title: 'Error',
            description: 'Passwords do not match.',
            variant: 'destructive',
        });
        setIsLoading(false);
        return;
    }
    
    const formData = new FormData(event.currentTarget);
    const fullName = formData.get('fullName') as string;
    const email = formData.get('email') as string;
    const location = formData.get('location') as string;
    const story = formData.get('story') as string;

    // --- Geolocation Simulation ---
    const locationCoordinates: { [key: string]: { lat: number; lon: number } } = {
        'jagtial': { lat: 18.7954, lon: 78.9313 },
        'pune': { lat: 18.5204, lon: 73.8567 },
        'kompally': { lat: 17.5333, lon: 78.4833 },
        'hyderabad': { lat: 17.3850, lon: 78.4867 }, // Default
    };

    let farmerCoords = locationCoordinates['hyderabad']; // Default to Hyderabad
    const locationLower = location.toLowerCase();

    for (const key in locationCoordinates) {
        if (locationLower.includes(key)) {
            farmerCoords = locationCoordinates[key];
            break;
        }
    }

    const lat = farmerCoords.lat;
    const lon = farmerCoords.lon;
    const geohash = geohashForLocation([lat, lon]);
    // --- End Geolocation Simulation ---


    try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // Update profile in Auth
        await updateProfile(user, { displayName: fullName });

        // Store farmer details and role in Firestore
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            name: fullName,
            location,
            story,
            role: 'farmer',
            createdAt: new Date(),
            latitude: lat,
            longitude: lon,
            geohash: geohash,
        });
        
        // Send verification email
        await sendEmailVerification(user);

        toast({
          title: 'Application Submitted!',
          description: 'Thank you for registering. A verification email has been sent to your inbox. Please verify your email before logging in.',
        });
        router.push('/login');

    } catch (error: any) {
        toast({
            title: 'Registration Failed',
            description: error.message || 'Could not create account.',
            variant: 'destructive',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
         <div className="absolute top-8 left-8">
             <BackButton />
        </div>
      <div className="w-full max-w-lg space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Join as a Farmer
            </h2>
            <p className="mt-2 text-center text-sm text-muted-foreground">
                Tell us a bit about yourself and your farm.
            </p>
        </div>
        <Card className="rounded-xl shadow-lg">
            <CardHeader>
                <CardTitle>Farmer Application</CardTitle>
                <CardDescription>Your application will be reviewed by our team.</CardDescription>
            </CardHeader>
            <CardContent>
                <form className="space-y-6" onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input id="fullName" name="fullName" type="text" required placeholder="John Kiptoo" disabled={isLoading} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input id="email" name="email" type="email" required placeholder="farmer@example.com" disabled={isLoading} />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Farm Location (City, State)</Label>
                        <Input id="location" name="location" type="text" required placeholder="Kompally, Telangana" disabled={isLoading} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="story">Your Story</Label>
                        <Textarea id="story" name="story" required placeholder="Tell us about your farm, your practices, and your goals..." disabled={isLoading} />
                    </div>
                     <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                        <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                            <Input id="password" name="password" type="password" required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} disabled={isLoading} />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm Password</Label>
                            <Input id="confirm-password" name="confirm-password" type="password" required placeholder="••••••••" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} disabled={isLoading} />
                        </div>
                    </div>
                    <div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="animate-spin mr-2"/>}
                            Submit Application
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}

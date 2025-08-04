'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Leaf } from 'lucide-react';
import { BackButton } from '@/components/back-button';
import type { FormEvent } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function FarmerRegistrationPage() {
  const { toast } = useToast();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast({
      title: 'Application Submitted!',
      description: 'Thank you for registering. Your application is under review.',
    });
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
                            <Input id="fullName" name="fullName" type="text" required placeholder="John Kiptoo" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email address</Label>
                            <Input id="email" name="email" type="email" required placeholder="you@example.com" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="location">Farm Location</Label>
                        <Input id="location" name="location" type="text" required placeholder="Rift Valley, Kenya" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="story">Your Story</Label>
                        <Textarea id="story" name="story" required placeholder="Tell us about your farm, your practices, and your goals..." />
                    </div>
                     <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-2">
                        <div className="space-y-2">
                        <Label htmlFor="password">Password</Label>
                            <Input id="password" name="password" type="password" required placeholder="••••••••" />
                        </div>
                        <div className="space-y-2">
                        <Label htmlFor="confirm-password">Confirm Password</Label>
                            <Input id="confirm-password" name="confirm-password" type="password" required placeholder="••••••••" />
                        </div>
                    </div>
                    <div>
                        <Button type="submit" className="w-full">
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

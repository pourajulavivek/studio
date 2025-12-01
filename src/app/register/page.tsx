import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Leaf, User, HeartHandshake, Building, Shield } from 'lucide-react';

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-4xl space-y-8">
        <div className="text-center">
            <Leaf className="mx-auto h-12 w-auto text-primary"/>
            <h2 className="mt-6 text-center text-3xl font-bold tracking-tight text-primary">
                Join the AgriAdopt Community
            </h2>
            <p className="mt-2 text-center text-lg text-muted-foreground">
                How would you like to get involved?
            </p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
            <Card className="rounded-xl shadow-lg text-center">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <HeartHandshake className="h-6 w-6" />
                    </div>
                    <CardTitle className="mt-4">Become an Adopter</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>
                        Support farmers directly by adopting their crops. Track growth, see your impact, and help cultivate a sustainable future.
                    </CardDescription>
                    <Button asChild className="mt-6 w-full">
                        <Link href="/register/adopter">Register as an Adopter</Link>
                    </Button>
                </CardContent>
            </Card>

             <Card className="rounded-xl shadow-lg text-center">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <User className="h-6 w-6" />
                    </div>
                    <CardTitle className="mt-4">Join as a Farmer</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>
                       List your crops for adoption, connect with a global community of supporters, and get the funding you need to grow.
                    </CardDescription>
                    <Button asChild variant="outline" className="mt-6 w-full">
                        <Link href="/register/farmer">Register as a Farmer</Link>
                    </Button>
                </CardContent>
            </Card>

            <Card className="rounded-xl shadow-lg text-center">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <Building className="h-6 w-6" />
                    </div>
                    <CardTitle className="mt-4">Join as a Bulk Buyer</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>
                        Register your business to purchase produce in bulk directly from our network of verified farmers.
                    </CardDescription>
                    <Button asChild variant="secondary" className="mt-6 w-full">
                        <Link href="/register/bulk-buyer">Register as a Buyer</Link>
                    </Button>
                </CardContent>
            </Card>
            
            <Card className="rounded-xl shadow-lg text-center border-destructive">
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive text-destructive-foreground">
                        <Shield className="h-6 w-6" />
                    </div>
                    <CardTitle className="mt-4">Register as Admin</CardTitle>
                </CardHeader>
                <CardContent>
                    <CardDescription>
                       Access the admin panel to manage users, adoptions, and platform settings. (For testing & management)
                    </CardDescription>
                    <Button asChild variant="destructive" className="mt-6 w-full">
                        <Link href="/register/admin">Register as Admin</Link>
                    </Button>
                </CardContent>
            </Card>
        </div>
        <div className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-accent hover:text-accent/90">
                Sign in here
            </Link>
        </div>
      </div>
    </div>
  );
}



'use client';

import Link from "next/link";
import Image from "next/image";
import { Sprout, Users, TrendingUp, Handshake, Leaf, Mail } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { getFarmers } from "@/lib/data";
import { FarmerCard } from "@/components/farmer-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, type FC, Suspense } from "react";
import type { Farmer } from "@/lib/data";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

const FeaturedFarmers: FC = () => {
  const [farmers, setFarmers] = useState<Farmer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFarmers = async () => {
      try {
        const farmersData = await getFarmers();
        setFarmers(farmersData);
      } catch (err) {
        if (err instanceof Error) {
            setError(err.message);
        } else {
            setError("An unknown error occurred.");
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchFarmers();
  }, []);

  if (isLoading) {
    return <FeaturedFarmersSkeleton />;
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Connection Error</AlertTitle>
            <AlertDescription>
                Could not load farmer data. This might be because:
                <ul className="list-disc pl-5 mt-2">
                    {error.includes("Firestore API is not enabled") && (
                         <li>
                          The Firestore API is not enabled. Please enable it{' '}
                          <a 
                            href="https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=agriadopt-c711f"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                          >
                            here
                          </a>.
                        </li>
                    )}
                    {error.includes("database not found") && (
                        <li>
                          A Firestore database has not been created. Please create one{' '}
                           <a 
                            href="https://console.firebase.google.com/project/agriadopt-c711f/firestore"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold underline"
                          >
                            here
                          </a>.
                        </li>
                    )}
                     <li>
                      Your device is offline or has an unstable connection.
                    </li>
                </ul>
                 <p className="mt-2 text-xs">Full error: {error}</p>
            </AlertDescription>
        </Alert>
    );
  }

  if (farmers.length === 0) {
      return <p className="text-center text-muted-foreground">No featured farmers found.</p>
  }

  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {farmers.slice(0, 3).map((farmer) => (
        <FarmerCard key={farmer.id} farmer={farmer} />
      ))}
    </div>
  );
}

function FeaturedFarmersSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="flex flex-col space-y-3">
          <Skeleton className="h-60 w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-8 w-full mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}


export default function Home() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);


  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32 flex items-center justify-center text-center">
          <div className="absolute inset-0 bg-black/50" />
          <Image
            src="https://placehold.co/1920x1080.png"
            alt="A beautiful farm landscape"
            fill
            className="absolute inset-0 -z-10 object-cover"
            data-ai-hint="farmers field"
            priority
          />
          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl drop-shadow-lg">
                Adopt a Crop, Empower a Farmer
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-200 drop-shadow-md">
                Join AgriAdopt to directly support rural farmers. Your sponsorship helps provide essential resources, fostering sustainable agriculture and empowering communities.
              </p>
              <div className="mt-10 flex flex-wrap gap-4 justify-center">
                <Link href="/crops" className={cn(buttonVariants({ size: "lg" }), "bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg")}>
                  Explore Crops <Sprout className="ml-2 h-5 w-5" />
                </Link>
                <Link href="#how-it-works" className={cn(buttonVariants({ size: "lg", variant: "secondary" }), "shadow-lg")}>
                  Learn More
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-16 md:py-24 bg-secondary/30">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">How It Works</h2>
                    <p className="mt-4 text-muted-foreground md:text-lg">A simple path to make a meaningful difference in just four steps.</p>
                </div>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">1</span>
                        </div>
                        <h3 className="text-xl font-semibold">Choose Your Crop</h3>
                        <p className="mt-2 text-muted-foreground">Browse our catalog and connect with a farmer’s story.</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">2</span>
                        </div>
                        <h3 className="text-xl font-semibold">Support the Farmer</h3>
                        <p className="mt-2 text-muted-foreground">Your adoption provides vital resources for the upcoming season.</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">3</span>
                        </div>
                        <h3 className="text-xl font-semibold">Track the Growth</h3>
                        <p className="mt-2 text-muted-foreground">Receive real-time updates and photos from the field.</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">4</span>
                        </div>
                        <h3 className="text-xl font-semibold">Share the Harvest</h3>
                        <p className="mt-2 text-muted-foreground">Choose to receive a sample or donate your share to the community.</p>
                    </div>
                </div>
            </div>
        </section>


        {/* Features Section */}
        <section id="features" className="w-full py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">Why Choose AgriAdopt?</h2>
              <p className="mt-4 text-muted-foreground md:text-lg">We bridge the gap between conscientious consumers and hardworking farmers.</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-3">
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                <div className="mb-4 text-accent"><Handshake size={48} /></div>
                <h3 className="text-xl font-bold">Direct Support</h3>
                <p className="mt-2 text-muted-foreground">Your funds go directly to the farmers, providing them with the financial stability to grow and thrive.</p>
              </div>
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                <div className="mb-4 text-accent"><TrendingUp size={48} /></div>
                <h3 className="text-xl font-bold">Transparent Impact</h3>
                <p className="mt-2 text-muted-foreground">Follow your crop's journey from seed to harvest with updates and see the tangible impact of your support.</p>
              </div>
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                 <div className="mb-4 text-accent"><Users size={48} /></div>
                <h3 className="text-xl font-bold">Community Focused</h3>
                <p className="mt-2 text-muted-foreground">By supporting a farmer, you are helping to strengthen local economies and promote sustainable agriculture.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Farmers Section */}
        <section className="w-full py-16 md:py-24 bg-secondary/30">
          <div className="container mx-auto px-4 md:px-6">
             <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">Meet Our Farmers</h2>
              <p className="mt-4 text-muted-foreground md:text-lg">The heart and soul of our platform. Read their stories and discover the crops they cultivate with passion.</p>
            </div>
            <Suspense fallback={<FeaturedFarmersSkeleton />}>
                <FeaturedFarmers />
            </Suspense>
             <div className="mt-12 text-center">
                 <Link href="/crops" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
                    Meet All Farmers & View Crops
                 </Link>
             </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="w-full py-16 md:py-24">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid gap-8 md:grid-cols-2 md:gap-16 items-center">
                    <div>
                         <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">Our Mission</h2>
                         <p className="mt-4 text-muted-foreground text-lg">
                            AgriAdopt was founded on a simple idea: to cultivate connections between the people who grow our food and the people who consume it. We believe in a world where every farmer has the resources they need to flourish and every consumer can play a direct role in building a more sustainable and equitable food system.
                         </p>
                         <p className="mt-4 text-muted-foreground text-lg">
                            We are more than a platform; we are a community dedicated to positive change, one crop at a time.
                         </p>
                    </div>
                    <div className="overflow-hidden rounded-xl shadow-lg">
                        <Image 
                            src="https://placehold.co/600x400.png"
                            alt="Team of AgriAdopt"
                            width={600}
                            height={400}
                            className="object-cover w-full h-full"
                            data-ai-hint="team smiling"
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* Newsletter Signup */}
        <section className="w-full py-16 md:py-24 bg-secondary/30">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <div className="text-primary mb-4"><Mail size={48} className="mx-auto"/></div>
              <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">Stay in the Loop</h2>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">
                Subscribe to our newsletter for the latest updates, farmer stories, and new crop listings.
              </p>
              {isClient && <form className="mt-6 flex max-w-md gap-x-4 mx-auto">
                <Input type="email" placeholder="Enter your email" required className="min-w-0 flex-auto"/>
                <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  Subscribe
                </Button>
              </form>}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

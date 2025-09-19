

'use client';

import Link from "next/link";
import Image from "next/image";
import { Sprout, Users, TrendingUp, Handshake, Leaf, Mail } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { getFarmers, getAllPlaceholderImages } from "@/lib/data";
import { FarmerCard } from "@/components/farmer-card";
import { Skeleton } from "@/components/ui/skeleton";
import { useEffect, useState, type FC, Suspense, useContext } from "react";
import type { Farmer } from "@/lib/data";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { LanguageContext, translations } from "@/context/language-context";

const FeaturedFarmers: FC<{ images: any }> = ({ images }) => {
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
        <FarmerCard key={farmer.id} farmer={farmer} images={images} />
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
    const { language } = useContext(LanguageContext);
    const t = translations[language];
    const [images, setImages] = useState<any>(null);

    useEffect(() => {
        setIsClient(true);
        async function fetchImages() {
          const fetchedImages = await getAllPlaceholderImages();
          setImages(fetchedImages);
        }
        fetchImages();
    }, []);

    if (!images) {
      return (
         <div className="flex flex-col min-h-screen">
          <main className="flex-1">
            <section className="relative w-full pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32 flex items-center justify-center text-center">
               <Skeleton className="absolute inset-0" />
            </section>
          </main>
        </div>
      )
    }

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative w-full pt-24 pb-16 md:pt-32 md:pb-24 lg:pt-40 lg:pb-32 flex items-center justify-center text-center">
          <div className="absolute inset-0 bg-black/50" />
          <Image
            src={images.homeHero.src}
            alt={images.homeHero.alt}
            fill
            className="absolute inset-0 -z-10 object-cover"
            data-ai-hint={images.homeHero.aiHint}
            priority
          />
          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl drop-shadow-lg">
                {t.heroTitle}
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-200 drop-shadow-md">
                {t.heroSubtitle}
              </p>
              <div className="mt-10 flex flex-wrap gap-4 justify-center">
                <Link href="/crops" className={cn(buttonVariants({ size: "lg" }), "bg-accent hover:bg-accent/90 text-accent-foreground shadow-lg")}>
                  {t.exploreCrops} <Sprout className="ml-2 h-5 w-5" />
                </Link>
                <Link href="#how-it-works" className={cn(buttonVariants({ size: "lg", variant: "secondary" }), "shadow-lg")}>
                  {t.learnMore}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="w-full py-16 md:py-24 bg-secondary/30">
            <div className="container mx-auto px-4 md:px-6">
                <div className="text-center max-w-2xl mx-auto mb-12">
                    <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">{t.howItWorksTitle}</h2>
                    <p className="mt-4 text-muted-foreground md:text-lg">{t.howItWorksSubtitle}</p>
                </div>
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">1</span>
                        </div>
                        <h3 className="text-xl font-semibold">{t.step1Title}</h3>
                        <p className="mt-2 text-muted-foreground">{t.step1Description}</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">2</span>
                        </div>
                        <h3 className="text-xl font-semibold">{t.step2Title}</h3>
                        <p className="mt-2 text-muted-foreground">{t.step2Description}</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">3</span>
                        </div>
                        <h3 className="text-xl font-semibold">{t.step3Title}</h3>
                        <p className="mt-2 text-muted-foreground">{t.step3Description}</p>
                    </div>
                     <div className="text-center">
                        <div className="flex items-center justify-center mx-auto mb-4 h-16 w-16 rounded-full bg-primary text-primary-foreground shadow-md">
                           <span className="text-2xl font-bold">4</span>
                        </div>
                        <h3 className="text-xl font-semibold">{t.step4Title}</h3>
                        <p className="mt-2 text-muted-foreground">{t.step4Description}</p>
                    </div>
                </div>
            </div>
        </section>


        {/* Features Section */}
        <section id="features" className="w-full py-16 md:py-24">
          <div className="container mx-auto px-4 md:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">{t.whyChooseTitle}</h2>
              <p className="mt-4 text-muted-foreground md:text-lg">{t.whyChooseSubtitle}</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-3">
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                <div className="mb-4 text-accent"><Handshake size={48} /></div>
                <h3 className="text-xl font-bold">{t.feature1Title}</h3>
                <p className="mt-2 text-muted-foreground">{t.feature1Description}</p>
              </div>
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                <div className="mb-4 text-accent"><TrendingUp size={48} /></div>
                <h3 className="text-xl font-bold">{t.feature2Title}</h3>
                <p className="mt-2 text-muted-foreground">{t.feature2Description}</p>
              </div>
              <div className="flex flex-col items-center text-center p-6 border rounded-xl shadow-md bg-card">
                 <div className="mb-4 text-accent"><Users size={48} /></div>
                <h3 className="text-xl font-bold">{t.feature3Title}</h3>
                <p className="mt-2 text-muted-foreground">{t.feature3Description}</p>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Farmers Section */}
        <section className="w-full py-16 md:py-24 bg-secondary/30">
          <div className="container mx-auto px-4 md:px-6">
             <div className="text-center max-w-2xl mx-auto mb-12">
              <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">{t.meetFarmersTitle}</h2>
              <p className="mt-4 text-muted-foreground md:text-lg">{t.meetFarmersSubtitle}</p>
            </div>
            <Suspense fallback={<FeaturedFarmersSkeleton />}>
                <FeaturedFarmers images={images} />
            </Suspense>
             <div className="mt-12 text-center">
                 <Link href="/crops" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
                    {t.meetAllFarmers}
                 </Link>
             </div>
          </div>
        </section>

        {/* About Us Section */}
        <section id="about" className="w-full py-16 md:py-24">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid gap-8 md:grid-cols-2 md:gap-16 items-center">
                    <div>
                         <h2 className="text-3xl font-bold tracking-tighter text-primary sm:text-4xl">{t.ourMissionTitle}</h2>
                         <p className="mt-4 text-muted-foreground text-lg">
                            {t.ourMissionDescription1}
                         </p>
                         <p className="mt-4 text-muted-foreground text-lg">
                            {t.ourMissionDescription2}
                         </p>
                    </div>
                    <div className="overflow-hidden rounded-xl shadow-lg">
                        <Image 
                            src={images.aboutUs.src}
                            alt={images.aboutUs.alt}
                            width={images.aboutUs.width}
                            height={images.aboutUs.height}
                            className="object-cover w-full h-full"
                            data-ai-hint={images.aboutUs.aiHint}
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
              <h2 className="text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t.newsletterTitle}</h2>
              <p className="mt-4 text-lg leading-8 text-muted-foreground">
                {t.newsletterSubtitle}
              </p>
              {isClient && <form className="mt-6 flex max-w-md gap-x-4 mx-auto">
                <Input type="email" placeholder={t.newsletterPlaceholder} required className="min-w-0 flex-auto"/>
                <Button type="submit" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  {t.subscribe}
                </Button>
              </form>}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

    
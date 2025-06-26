import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { farmers, crops } from "@/lib/data";
import { FarmerCard } from "@/components/farmer-card";
import { CropCard } from "@/components/crop-card";
import { ArrowRight, Sprout, BookOpenCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40">
          <div className="absolute inset-0 bg-background/50" />
          <Image
            src="https://placehold.co/1920x1080.png"
            alt="A beautiful farm landscape"
            layout="fill"
            objectFit="cover"
            className="absolute inset-0 -z-10"
            data-ai-hint="farmers field"
          />
          <div className="container relative z-10 mx-auto px-4 md:px-6">
            <div className="max-w-3xl text-left">
              <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl md:text-6xl drop-shadow-md">
                Adopt a Crop Empower a Farmer
              </h1>
              <p className="mt-6 text-lg leading-8 text-primary-foreground/90 drop-shadow-sm">
                Join AgriAdopt to directly support rural farmers. Your sponsorship helps provide essential resources, fostering sustainable agriculture and empowering communities.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Button asChild size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground">
                  <Link href="/crops">
                    Explore Crops <Sprout className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="secondary">
                  <Link href="/help">
                    How It Works <BookOpenCheck className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="farmers" className="w-full py-12 md:py-24 lg:py-32">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Our Featured Farmers</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Meet the heart and soul of our fields. Read their stories and learn how your support can make a difference.
                </p>
              </div>
            </div>
            <div className="mx-auto mt-12 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {farmers.slice(0, 3).map((farmer) => (
                <FarmerCard key={farmer.id} farmer={farmer} />
              ))}
            </div>
          </div>
        </section>

        <section id="crops" className="w-full py-12 md:py-24 lg:py-32 bg-secondary/50">
          <div className="container mx-auto px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Crops for Adoption</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  Every adoption is a seed of change. Browse available crops and choose where to make your impact.
                </p>
              </div>
            </div>
            <div className="mx-auto mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {crops.slice(0, 4).map((crop) => (
                <CropCard key={crop.id} crop={crop} />
              ))}
            </div>
            <div className="mt-12 text-center">
              <Button asChild variant="outline">
                <Link href="/crops">
                  View All Crops <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

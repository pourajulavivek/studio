import Link from "next/link";
import Image from "next/image";
import { Sprout, BookOpenCheck } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-1">
        <section className="relative w-full py-20 md:py-32 lg:py-40 flex items-center justify-center">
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
            <div className="max-w-3xl text-center mx-auto">
              <h1 className="text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl md:text-6xl drop-shadow-md">
                Adopt a Crop, Empower a Farmer
              </h1>
              <p className="mt-6 text-lg leading-8 text-primary-foreground/90 drop-shadow-sm">
                Join AgriAdopt to directly support rural farmers. Your sponsorship helps provide essential resources, fostering sustainable agriculture and empowering communities.
              </p>
              <div className="mt-10 flex flex-wrap gap-4 justify-center">
                <Link href="/crops" className={cn(buttonVariants({ size: "lg" }), "bg-accent hover:bg-accent/90 text-accent-foreground")}>
                  Explore Crops <Sprout className="ml-2 h-5 w-5" />
                </Link>
                <Link href="/help" className={cn(buttonVariants({ size: "lg", variant: "secondary" }))}>
                  How It Works <BookOpenCheck className="ml-2 h-5 w-5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

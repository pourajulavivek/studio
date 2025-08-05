import Image from "next/image";
import Link from "next/link";
import type { Farmer } from "@/lib/data";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";

type FarmerCardProps = {
  farmer: Farmer;
};

export function FarmerCard({ farmer }: FarmerCardProps) {
  return (
    <Card className="flex flex-col overflow-hidden rounded-xl shadow-lg transition-transform hover:scale-105">
      <CardHeader className="p-0">
        <Image
          src={farmer.imageUrl || 'https://placehold.co/400x400.png'}
          alt={`Photo of ${farmer.name}`}
          width={400}
          height={400}
          className="h-60 w-full object-cover"
          data-ai-hint="farmer portrait"
        />
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <CardTitle className="mb-2 text-xl">{farmer.name}</CardTitle>
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="mr-1 h-4 w-4" />
          {farmer.location}
        </div>
        <p className="mt-3 text-sm text-foreground/80 line-clamp-3">
          {farmer.story}
        </p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full" variant="outline">
          <Link href={`/farmers/${farmer.id}`}>View Profile</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}

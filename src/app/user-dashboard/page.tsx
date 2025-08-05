
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Leaf, LogOut, Map, ShoppingCart, User, Users } from 'lucide-react';

const navigationLinks = [
  {
    href: '/crops',
    icon: <ShoppingCart className="h-8 w-8 text-primary" />,
    title: 'Products',
    description: 'Browse and find fresh produce from our farmers.',
  },
  {
    href: '/crops',
    icon: <Leaf className="h-8 w-8 text-primary" />,
    title: 'Adopt a Crop',
    description: 'Support a farmer by adopting their crops for a season.',
  },
  {
    href: '/nearby-farms',
    icon: <Map className="h-8 w-8 text-primary" />,
    title: 'Nearby Farms',
    description: 'Discover and connect with farms in your local area.',
  },
  {
    href: '/profile', // Placeholder link
    icon: <User className="h-8 w-8 text-primary" />,
    title: 'My Profile',
    description: 'View and edit your personal information and settings.',
  },
];

export default function UserDashboardPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8 md:px-6 md:py-16">
      <div className="text-center mb-12">
        <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl text-primary">Welcome to Your Dashboard</h1>
        <p className="mt-4 text-muted-foreground md:text-xl/relaxed">
          Here you can manage your adoptions, view products, and connect with farmers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {navigationLinks.map((link) => (
          <Link href={link.href} key={link.title} className="group">
            <Card className="rounded-xl shadow-md h-full transition-all group-hover:shadow-lg group-hover:border-primary">
              <CardHeader className="flex flex-row items-center gap-4">
                {link.icon}
                <CardTitle>{link.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>{link.description}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="mt-12 text-center">
        <Button variant="outline" asChild>
          <Link href="/">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Link>
        </Button>
      </div>
    </div>
  );
}

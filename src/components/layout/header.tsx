"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants, Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { usePathname, useRouter } from "next/navigation";
import { MapPin, LogOut } from "lucide-react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";


const navLinks = [
  { href: "/crops", label: "Explore Crops" },
  { href: "/nearby-farms", label: "Nearby Farms" },
  { href: "/#about", label: "Our Mission" },
  { href: "/help", label: "Help" },
];


export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
      router.push('/');
    } catch (error) {
      toast({
        title: "Logout Failed",
        description: "There was an error logging you out.",
        variant: "destructive"
      });
    }
  }

  const isAuthPage = pathname === '/login' || pathname === '/register' || pathname.startsWith('/register/');

  if (isAuthPage) {
    return (
       <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
            <Link href="/" className="flex items-center space-x-2">
              <Icons.Logo className="h-6 w-6 text-primary" />
              <span className="font-bold sm:inline-block">AgriAdopt</span>
            </Link>
          </div>
        </header>
    )
  }

  // A different header for dashboard pages
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/farmer-dashboard') || pathname.startsWith('/admin')) {
      return (
         <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
              <Link href="/" className="flex items-center space-x-2">
                <Icons.Logo className="h-6 w-6 text-primary" />
                <span className="font-bold sm:inline-block">AgriAdopt</span>
              </Link>
              <nav className="flex items-center gap-2">
                 <Button variant="outline" onClick={handleLogout}>
                   <LogOut className="mr-2" /> Logout
                 </Button>
              </nav>
            </div>
          </header>
      )
  }


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <div className="flex flex-1 items-center justify-start">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.Logo className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block">AgriAdopt</span>
          </Link>
           <nav className="hidden items-center gap-4 text-sm md:flex">
             {navLinks.map(({ href, label }) => (
                <Link
                  key={label}
                  href={href}
                  className={cn(
                    "transition-colors hover:text-foreground/80",
                    pathname === href ? "text-foreground" : "text-foreground/60"
                  )}
                >
                  {label}
                </Link>
              ))}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end">
          <nav className="flex items-center gap-2">
            {!isLoading && user ? (
              <>
                 <Link href="/dashboard" className={cn(buttonVariants({ variant: "ghost" }))}>
                   Dashboard
                 </Link>
                 <Button variant="outline" onClick={handleLogout}>
                   <LogOut className="mr-2" /> Logout
                 </Button>
              </>
            ) : !isLoading ? (
               <>
                <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>
                  Login
                </Link>
                <Link href="/register" className={cn(buttonVariants({ variant: "default" }))}>
                  Sign Up
                </Link>
               </>
            ) : null}
          </nav>
        </div>
      </div>
    </header>
  );
}

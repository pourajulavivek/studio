"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { usePathname } from "next/navigation";
import { MapPin } from "lucide-react";

const navLinks = [
  { href: "/crops", label: "Explore Crops" },
  { href: "/nearby-farms", label: "Nearby Farms" },
  { href: "/#about", label: "Our Mission" },
  { href: "/help", label: "Help" },
];


export default function Header() {
  const pathname = usePathname();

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
                 <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
                  Logout
                </Link>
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
            <Link href="/login" className={cn(buttonVariants({ variant: "ghost" }))}>
              Login
            </Link>
             <Link href="/register" className={cn(buttonVariants({ variant: "default" }))}>
              Sign Up
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}

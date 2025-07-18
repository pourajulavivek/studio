"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Icons } from "@/components/icons";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center">
        <div className="flex flex-1 items-center justify-start">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Icons.Logo className="h-6 w-6 text-primary" />
            <span className="font-bold sm:inline-block">AgriAdopt</span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end">
          <nav className="flex items-center gap-2">
            <Link href="/login" className={cn(buttonVariants({ variant: "outline" }))}>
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

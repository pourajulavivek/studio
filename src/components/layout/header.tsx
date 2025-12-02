

"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants, Button } from "@/components/ui/button";
import { Icons } from "@/components/icons";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, MapPin, Languages, ShoppingCart, Menu } from "lucide-react";
import { onAuthStateChanged, signOut, type User as AuthUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useEffect, useState, useContext } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getUserById, type User } from "@/lib/data";
import { LanguageContext } from "@/context/language-context";
import { ThemeToggle } from "../theme-toggle";
import { useCart } from "@/hooks/use-cart";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";


const navLinks = [
  { href: "/#about", label: "Our Mission" },
  { href: "/help", label: "Help" },
];


export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { language, setLanguage } = useContext(LanguageContext);
  const { cartCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentAuthUser) => {
      if (currentAuthUser) {
        setAuthUser(currentAuthUser);
        try {
          const profile = await getUserById(currentAuthUser.uid);
          setUserProfile(profile);
        } catch (error) {
          console.error("Failed to fetch user profile in header:", error);
          setUserProfile(null);
        }
      } else {
        setAuthUser(null);
        setUserProfile(null);
      }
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

  const getDashboardHref = () => {
    if (userProfile?.role === 'farmer') {
        return '/farmer-dashboard';
    } else if (userProfile?.role === 'admin') {
        return '/admin';
    } else if (userProfile?.role === 'bulkBuyer') {
        return '/bulk-buyer-dashboard';
    } else if (userProfile?.role === 'deliveryPerson') {
        return '/delivery-dashboard';
    }
    return '/dashboard';
  }
  
  const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => (
    <SheetClose asChild>
      <Link href={href} className="block px-4 py-2 text-lg text-foreground hover:bg-secondary rounded-md">
        {children}
      </Link>
    </SheetClose>
  );

  const isAuthPage = pathname === '/login' || pathname.startsWith('/register/');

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
  if (pathname.startsWith('/dashboard') || pathname.startsWith('/farmer-dashboard') || pathname.startsWith('/admin') || pathname.startsWith('/profile') || pathname.startsWith('/user-dashboard') || pathname.startsWith('/bulk-buyer-dashboard') || pathname.startsWith('/delivery-dashboard')) {
      return (
         <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
          <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
              <Link href="/" className="flex items-center space-x-2">
                <Icons.Logo className="h-6 w-6 text-primary" />
                <span className="font-bold sm:inline-block">AgriAdopt</span>
              </Link>
              <nav className="flex items-center gap-2">
                {isClient && userProfile?.role === 'adopter' && (
                  <Button variant="ghost" size="icon" className="relative" asChild>
                    <Link href="/dashboard#cart">
                      <ShoppingCart className="h-[1.2rem] w-[1.2rem]" />
                      <span className="sr-only">View Cart</span>
                      {cartCount > 0 && (
                        <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  </Button>
                )}
                <ThemeToggle />
                {isClient && !isLoading && authUser && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                        <Avatar className="h-9 w-9">
                          <AvatarImage src={authUser.photoURL ?? ''} alt={authUser.displayName ?? 'User'} />
                          <AvatarFallback>{authUser.email?.[0].toUpperCase()}</AvatarFallback>
                        </Avatar>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56" align="end" forceMount>
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none">My Account</p>
                          <p className="text-xs leading-none text-muted-foreground">
                            {authUser.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                         <Link href={getDashboardHref()}>Dashboard</Link>
                      </DropdownMenuItem>
                       <DropdownMenuItem asChild>
                         <Link href="/profile">Profile</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log out</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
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
              {isClient && !isLoading && authUser && (
                <>
                  <Link
                    href="/crops"
                    className={cn(
                      "transition-colors hover:text-foreground/80",
                      pathname === "/crops" ? "text-foreground" : "text-foreground/60"
                    )}
                  >
                    Explore Crops
                  </Link>
                  <Link
                    href="/nearby-crops"
                    className={cn(
                      "transition-colors hover:text-foreground/80",
                      pathname === "/nearby-crops" ? "text-foreground" : "text-foreground/60"
                    )}
                  >
                    Nearby Crops
                  </Link>
                </>
              )}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-end">
          {/* Mobile Menu */}
           <div className="md:hidden">
             <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <div className="p-4">
                  <Link href="/" className="mr-6 flex items-center space-x-2 mb-8" onClick={() => setMobileMenuOpen(false)}>
                    <Icons.Logo className="h-6 w-6 text-primary" />
                    <span className="font-bold">AgriAdopt</span>
                  </Link>
                  <nav className="flex flex-col gap-4">
                    {navLinks.map(({ href, label }) => (
                      <NavLink key={href} href={href}>{label}</NavLink>
                    ))}
                    {isClient && !isLoading && authUser && (
                        <>
                           <NavLink href="/crops">Explore Crops</NavLink>
                           <NavLink href="/nearby-crops">Nearby Crops</NavLink>
                        </>
                    )}
                     <div className="pt-4 border-t">
                      {isClient && !isLoading && authUser ? (
                        <NavLink href={getDashboardHref()}>My Dashboard</NavLink>
                      ) : isClient && !isLoading ? (
                        <>
                          <NavLink href="/login">Login</NavLink>
                          <NavLink href="/register">Sign Up</NavLink>
                        </>
                      ) : null}
                    </div>
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
           </div>
           
           {/* Desktop Menu */}
          <nav className="hidden md:flex items-center gap-2">
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Languages className="h-[1.2rem] w-[1.2rem]" />
                        <span className="sr-only">Change language</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Select Language</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuRadioGroup value={language} onValueChange={setLanguage}>
                        <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="hi">हिंदी (Hindi)</DropdownMenuRadioItem>
                        <DropdownMenuRadioItem value="te">తెలుగు (Telugu)</DropdownMenuRadioItem>
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>
            
            <ThemeToggle />

            {isClient && userProfile?.role === 'adopter' && (
              <Button variant="ghost" size="icon" className="relative" asChild>
                <Link href="/dashboard#cart">
                  <ShoppingCart className="h-[1.2rem] w-[1.2rem]" />
                  <span className="sr-only">View Cart</span>
                  {cartCount > 0 && (
                    <span className="absolute top-0 right-0 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-red-100 transform translate-x-1/2 -translate-y-1/2 bg-red-600 rounded-full">
                      {cartCount}
                    </span>
                  )}
                </Link>
              </Button>
            )}


            {isClient && !isLoading && authUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="secondary" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                       <AvatarImage src={authUser.photoURL ?? ''} alt={authUser.displayName ?? 'User'} />
                       <AvatarFallback>{authUser.email?.[0].toUpperCase()}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                   <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">My Account</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {authUser.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                   <DropdownMenuItem asChild>
                     <Link href={getDashboardHref()}>Dashboard</Link>
                  </DropdownMenuItem>
                   <DropdownMenuItem asChild>
                     <Link href="/profile">Profile</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : isClient && !isLoading ? (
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

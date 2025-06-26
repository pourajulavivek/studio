import Link from 'next/link';
import { Icons } from '@/components/icons';

export default function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex flex-col items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-8 md:flex-row md:gap-2 md:px-0">
          <Icons.Logo className="h-6 w-6 text-primary" />
          <p className="text-center text-sm leading-loose md:text-left">
            Built by AgriAdopt. The source for connecting communities.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/#">Terms of Service</Link>
          <Link href="/#">Privacy Policy</Link>
        </div>
      </div>
    </footer>
  );
}

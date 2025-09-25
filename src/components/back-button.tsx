
'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useContext } from 'react';
import { LanguageContext, translations } from '@/context/language-context';

export function BackButton() {
  const router = useRouter();
  const { language } = useContext(LanguageContext);
  const t = translations[language];

  return (
    <Button variant="outline" onClick={() => router.back()}>
      <ArrowLeft className="mr-2 h-4 w-4" />
      {t.back}
    </Button>
  );
}

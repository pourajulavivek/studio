
'use client';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

export const Map = () => useMemo(() => dynamic(() => import('@/components/map'), { 
    loading: () => <p>A map is loading...</p>,
    ssr: false 
}), []);

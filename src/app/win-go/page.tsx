
"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ChevronLeft, Wallet, RefreshCw } from 'lucide-react';
import { useState } from 'react';

export default function WinGoPage() {
    const router = useRouter();
    const [balance, setBalance] = useState(267.97);
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            const newBalance = Math.random() * 100 + 200;
            setBalance(newBalance);
            setIsRefreshing(false);
        }, 1500);
    };

    return (
        <div className="bg-background text-foreground min-h-screen font-body">
            <header className="bg-destructive text-white p-4 flex items-center justify-between sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold">Win Go</h1>
                <div className="flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    <span>₹{balance.toFixed(2)}</span>
                    <RefreshCw 
                        className={`h-4 w-4 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
                        onClick={handleRefreshBalance}
                    />
                </div>
            </header>

            <main className="p-4">
                <div className="text-center py-20">
                    <h2 className="text-2xl font-bold">Win Go Game</h2>
                    <p className="text-muted-foreground">Game content will be added here.</p>
                </div>
            </main>
        </div>
    );
}

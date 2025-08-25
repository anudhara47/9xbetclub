
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RefreshCw, ArrowLeftRight, DollarSign } from 'lucide-react';

const CrashGame = () => {
    const router = useRouter();
    const [gameState, setGameState] = useState<'waiting' | 'counting' | 'crashed'>('waiting');
    const [multiplier, setMultiplier] = useState(1.00);
    const [crashPoint, setCrashPoint] = useState(1.00);
    const [waitTimer, setWaitTimer] = useState(10);
    const [roundId, setRoundId] = useState('');
    const [balance, setBalance] = useState(267.97);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [history, setHistory] = useState<{ id: string, multiplier: number }[]>([]);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            const newBalance = Math.random() * 100 + 200;
            setBalance(newBalance);
            setIsRefreshing(false);
        }, 1500);
    };

    const generateRoundId = () => {
        return `R-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    const startNewRound = () => {
        setRoundId(generateRoundId());
        setGameState('waiting');
        setWaitTimer(10);
        setMultiplier(1.00);
        const newCrashPoint = parseFloat((Math.random() * 99 + 1.01).toFixed(2));
        setCrashPoint(newCrashPoint);
    };

    // Initial round start
    useEffect(() => {
        startNewRound();
    }, []);
    
    // Waiting timer logic
    useEffect(() => {
        if (gameState === 'waiting' && waitTimer > 0) {
            const timer = setTimeout(() => {
                setWaitTimer(prev => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (gameState === 'waiting' && waitTimer === 0) {
            setGameState('counting');
        }
    }, [gameState, waitTimer]);

    // Counting and crash logic
    useEffect(() => {
        if (gameState === 'counting') {
            const interval = setInterval(() => {
                setMultiplier(prev => {
                    const newMultiplier = parseFloat((prev + 0.01).toFixed(2));
                    if (newMultiplier >= crashPoint) {
                        clearInterval(interval);
                        setGameState('crashed');
                        return crashPoint;
                    }
                    if (newMultiplier >= 10000) {
                        clearInterval(interval);
                        setGameState('crashed');
                        return 10000;
                    }
                    return newMultiplier;
                });
            }, 50); // Speed of multiplier increase

            return () => clearInterval(interval);
        }
    }, [gameState, crashPoint]);

    // Crashed state logic
    useEffect(() => {
        if (gameState === 'crashed') {
             // Add result to history
            setHistory(prevHistory => [
                { id: roundId, multiplier: multiplier },
                ...prevHistory
            ].slice(0, 10));

            const timer = setTimeout(() => {
                startNewRound();
            }, 3000); // 3-second delay after crash before starting new round wait
            return () => clearTimeout(timer);
        }
    }, [gameState, roundId, multiplier]);


    const renderContent = () => {
        switch(gameState) {
            case 'waiting':
                return (
                    <div className="text-center">
                        <p className="text-2xl font-semibold text-gray-400">Next round in...</p>
                        <p className="text-6xl font-bold text-white">{waitTimer}</p>
                    </div>
                );
            case 'counting':
                 return <p className="text-7xl font-bold text-green-400">{multiplier.toFixed(2)}x</p>;
            case 'crashed':
                return (
                    <div className="text-center">
                        <p className="text-3xl font-semibold text-red-500">Crashed!</p>
                        <p className="text-6xl font-bold text-red-600">{multiplier.toFixed(2)}x</p>
                    </div>
                );
        }
    }

    return (
         <div className="flex flex-col items-center justify-start min-h-screen bg-background p-4 pt-8">
            <Card className="w-full max-w-md bg-secondary/30 border-primary/20 mb-4">
                <CardContent className="p-4">
                    <div className="flex justify-between items-center text-sm text-muted-foreground">
                        <span>Wallet balance</span>
                        <RefreshCw 
                            className={`h-4 w-4 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
                            onClick={handleRefreshBalance}
                        />
                    </div>
                    <div className="text-2xl font-bold text-foreground mt-1 text-center">
                        ₹{balance.toFixed(2)}
                    </div>
                    <div className="grid grid-cols-2 gap-3 mt-4">
                        <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg" onClick={() => router.push('/deposit')}>
                            <DollarSign className="mr-2 h-4 w-4" /> Deposit
                        </Button>
                        <Button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg" onClick={() => router.push('/withdraw')}>
                            <ArrowLeftRight className="mr-2 h-4 w-4" /> Withdraw
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card className="w-full max-w-[600px] h-[200px] border-2 border-white bg-black mb-4">
                <CardContent className="h-full flex flex-col items-center justify-center relative">
                    {renderContent()}
                    <div className="absolute bottom-2 left-2 text-xs text-gray-500 font-mono">
                        Round ID: {roundId}
                    </div>
                </CardContent>
            </Card>

            <Card className="w-full max-w-[600px] bg-secondary/30 border-primary/20">
                <CardContent className="p-2">
                    <p className="text-sm text-muted-foreground mb-2 text-center">Recent Crashes</p>
                    <div className="flex items-center justify-center gap-2 overflow-x-auto p-2 bg-black/20 rounded-md">
                       {history.map(item => (
                           <span key={item.id} className={`px-2 py-1 rounded-md text-xs font-bold ${item.multiplier < 2 ? 'text-blue-400' : item.multiplier < 5 ? 'text-purple-400' : 'text-pink-400'}`}>
                               {item.multiplier.toFixed(2)}x
                           </span>
                       ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};


export default function AviatorPage() {
    return <CrashGame />;
}

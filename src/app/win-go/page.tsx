
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, Wallet, RefreshCw, Volume2, HelpCircle, History, Headset } from 'lucide-react';
import { CountdownTimer } from '@/components/ui/countdown-timer';
import { NumberBall } from '@/components/ui/number-ball';

const gameModes = [
    { id: '30s', name: 'WinGo 30sec' },
    { id: '1m', name: 'WinGo 1 Min' },
    { id: '3m', name: 'WinGo 3 Min' },
    { id: '5m', name: 'WinGo 5 Min' },
];

const multipliers = [
    { label: 'X1', value: 1 },
    { label: 'X5', value: 5 },
    { label: 'X10', value: 10 },
    { label: 'X20', value: 20 },
    { label: 'X50', value: 50 },
    { label: 'X100', value: 100 },
]

export default function WinGoPage() {
    const router = useRouter();
    const [balance, setBalance] = useState(268.06);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedGameMode, setSelectedGameMode] = useState('30s');
    const [previousResults, setPreviousResults] = useState([6, 9, 8, 4, 4]);
    const [selectedMultiplier, setSelectedMultiplier] = useState(1);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            const newBalance = Math.random() * 100 + 200;
            setBalance(newBalance);
            setIsRefreshing(false);
        }, 1500);
    };

    const handleTimerEnd = () => {
        const newResult = Math.floor(Math.random() * 10);
        setPreviousResults(prev => [newResult, ...prev.slice(0, 4)]);
    };
    
    // Calculate a dynamic key for the timer to force a re-render
    const timerKey = `${selectedGameMode}-${previousResults[0]}`;

    return (
        <div className="bg-gradient-to-b from-destructive/10 via-background to-background text-foreground min-h-screen font-body">
            <header className="bg-destructive/20 text-destructive-foreground p-4 flex items-center justify-between sticky top-0 z-10 shadow-sm backdrop-blur-sm">
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-xl font-bold text-destructive">9xbetclub</h1>
                <div className="flex items-center gap-2">
                     <Button variant="ghost" size="icon" className="text-destructive">
                        <Headset className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive">
                        <History className="h-6 w-6" />
                    </Button>
                </div>
            </header>

            <main className="p-4 space-y-4">
                <Card className="shadow-lg rounded-2xl overflow-hidden">
                    <CardContent className="p-4 bg-card">
                         <div className="flex justify-between items-center text-sm text-muted-foreground">
                            <span>Wallet balance</span>
                         </div>
                         <div className="flex justify-between items-center">
                            <div className="text-2xl font-bold text-foreground mt-1 flex items-center gap-2">
                                <Wallet className="h-5 w-5 text-destructive" />
                                <span>₹{balance.toFixed(2)}</span>
                                <RefreshCw 
                                    className={`h-4 w-4 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
                                    onClick={handleRefreshBalance}
                                />
                            </div>
                         </div>
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <Button className="bg-destructive/80 text-destructive-foreground shadow-lg rounded-full" onClick={() => router.push('/withdraw')}>
                                Withdraw
                            </Button>
                            <Button className="bg-green-500/80 text-white shadow-lg rounded-full" onClick={() => router.push('/deposit')}>
                                Deposit
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="flex items-center justify-between bg-card p-2 rounded-full shadow-md">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <Volume2 className="h-5 w-5" />
                    </Button>
                    <Button variant="destructive" size="sm" className="rounded-full text-sm">
                        Detail
                    </Button>
                </div>
                
                <div className="grid grid-cols-4 gap-2 text-center">
                    {gameModes.map(mode => (
                        <Button
                            key={mode.id}
                            variant={selectedGameMode === mode.id ? 'destructive' : 'secondary'}
                            className="flex flex-col h-auto p-2 rounded-lg"
                            onClick={() => setSelectedGameMode(mode.id)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            <span className="text-xs mt-1">{mode.name}</span>
                        </Button>
                    ))}
                </div>

                <Card className="rounded-2xl shadow-lg border-destructive/20 bg-destructive/10 text-destructive-foreground">
                    <CardContent className="p-4 flex justify-between items-center">
                        <div>
                            <Button variant="outline" size="sm" className="rounded-full bg-destructive/20 border-destructive/30 text-destructive-foreground mb-2 text-xs">
                                <HelpCircle className="h-4 w-4 mr-1" />
                                How to play
                            </Button>
                            <div className="font-semibold text-sm">WinGo {selectedGameMode}</div>
                            <div className="flex gap-1 mt-2">
                                {previousResults.map((num, i) => (
                                    <div key={i} className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${[0,5].includes(num) ? 'bg-violet-400' : [2,4,6,8].includes(num) ? 'bg-red-400' : 'bg-green-400' } text-white`}>
                                        {num}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="text-right">
                             <p className="text-sm">Time remaining</p>
                             <CountdownTimer 
                                key={timerKey}
                                initialSeconds={selectedGameMode === '1m' ? 60 : selectedGameMode === '3m' ? 180 : selectedGameMode === '5m' ? 300 : 30} 
                                onEnd={handleTimerEnd} 
                            />
                             <p className="text-sm font-mono mt-1">20250824100052126</p>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-3 gap-3">
                    <Button className="h-12 text-lg font-bold bg-green-500 hover:bg-green-600 text-white shadow-lg">Green</Button>
                    <Button className="h-12 text-lg font-bold bg-violet-500 hover:bg-violet-600 text-white shadow-lg">Violet</Button>
                    <Button className="h-12 text-lg font-bold bg-red-500 hover:bg-red-600 text-white shadow-lg">Red</Button>
                </div>
                
                 <div className="grid grid-cols-5 gap-3">
                    {[...Array(10).keys()].map(num => (
                        <NumberBall key={num} number={num} />
                    ))}
                </div>

                <div className="flex justify-between items-center space-x-2">
                    <Button variant="outline" className="rounded-full">Random</Button>
                    <div className="flex-grow grid grid-cols-6 gap-1 bg-card p-1 rounded-full">
                         {multipliers.map(m => (
                            <Button 
                                key={m.value}
                                onClick={() => setSelectedMultiplier(m.value)}
                                variant={selectedMultiplier === m.value ? 'destructive' : 'ghost'}
                                size="sm" 
                                className="rounded-full text-xs h-7"
                            >
                                {m.label}
                            </Button>
                        ))}
                    </div>
                </div>

                <div className="flex bg-card p-1 rounded-full">
                    <Button className="flex-1 h-12 text-lg font-bold bg-orange-500 hover:bg-orange-600 rounded-full shadow-lg text-white">Big</Button>
                    <Button className="flex-1 h-12 text-lg font-bold bg-blue-500 hover:bg-blue-600 rounded-full shadow-lg text-white">Small</Button>
                </div>
                 <div className="h-20"></div>
            </main>
        </div>
    );
}


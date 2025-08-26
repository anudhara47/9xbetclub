
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, History, Play, Zap, HelpCircle } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';
import { cn } from '@/lib/utils';

const VortexDisplay = ({ multiplier, gameState }: { multiplier: number, gameState: string }) => {
    const vortexPaths = 5;
    return (
        <div className="relative w-64 h-64">
            {[...Array(vortexPaths)].map((_, i) => (
                <div
                    key={i}
                    className="absolute inset-0 flex items-center justify-center"
                    style={{ transform: `rotate(${i * (360 / vortexPaths)}deg)` }}
                >
                    <div
                        className={cn(
                            "w-2 h-32 bg-gradient-to-t from-purple-500 to-cyan-400 transition-all duration-500",
                            gameState === 'spinning' ? 'opacity-100' : 'opacity-0 scale-y-0',
                        )}
                        style={{
                            animation: gameState === 'spinning' ? `spin 2s linear infinite` : 'none',
                            transformOrigin: 'bottom',
                            transform: `scaleY(${Math.min(1, multiplier / 10)})`
                        }}
                    ></div>
                </div>
            ))}
             <div className="absolute inset-0 rounded-full bg-black/30 flex items-center justify-center">
                <div className={cn(
                    "text-center transition-all duration-300",
                    gameState === 'collapsed' ? 'scale-90 opacity-50' : ''
                )}>
                    <p className={cn(
                        "text-6xl font-bold tracking-tighter",
                         gameState === 'collapsed' ? 'text-red-500' : 'text-cyan-300'
                    )}>
                        {multiplier.toFixed(2)}x
                    </p>
                     {gameState === 'collapsed' && <p className="text-xl font-bold text-red-500 mt-2">Collapsed!</p>}
                </div>
            </div>
        </div>
    );
};


export default function VortexPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance } = useBalance();

    const [betAmount, setBetAmount] = useState(10.00);
    const [autoCashOutMultiplier, setAutoCashOutMultiplier] = useState(2.00);
    const [useAutoCashOut, setUseAutoCashOut] = useState(false);
    
    const [gameState, setGameState] = useState<'betting' | 'spinning' | 'collapsed'>('betting');
    const [currentMultiplier, setCurrentMultiplier] = useState(1.00);
    
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const hasCashedOutRef = useRef<boolean>(false);

    const handleBet = () => {
        if ((balance ?? 0) < betAmount) {
            toast({ variant: 'destructive', title: 'Insufficient balance' });
            return;
        }
        
        updateBalance(prev => prev - betAmount);
        setGameState('spinning');
        hasCashedOutRef.current = false;
        setCurrentMultiplier(1.00);

        const collapsePoint = 1 + Math.random() * 20; // Collapses between 1x and 21x

        intervalRef.current = setInterval(() => {
            setCurrentMultiplier(prevMultiplier => {
                const increment = 0.01 + (prevMultiplier / 100);
                const newMultiplier = prevMultiplier + increment;
                
                if (useAutoCashOut && !hasCashedOutRef.current && newMultiplier >= autoCashOutMultiplier) {
                    handleCashOut(autoCashOutMultiplier);
                }

                if (newMultiplier >= collapsePoint) {
                    if (intervalRef.current) clearInterval(intervalRef.current);
                    setGameState('collapsed');
                    
                    if (!hasCashedOutRef.current) {
                        toast({
                            variant: 'destructive',
                            title: 'Vortex Collapsed!',
                            description: 'You did not cash out in time.',
                        });
                    }

                    setTimeout(() => {
                        setGameState('betting');
                        setCurrentMultiplier(1.00);
                    }, 2000);
                    
                    return collapsePoint;
                }
                
                return newMultiplier;
            });
        }, 50);
    };

    const handleCashOut = (cashoutMultiplier?: number) => {
        const finalMultiplier = cashoutMultiplier || currentMultiplier;
        if (gameState !== 'spinning' || hasCashedOutRef.current) return;
        
        hasCashedOutRef.current = true;
        
        const winnings = betAmount * finalMultiplier;
        updateBalance(prev => prev + winnings);
        
        toast({
            title: 'Cashed Out!',
            description: `You won ₹${winnings.toFixed(2)} at ${finalMultiplier.toFixed(2)}x.`,
        });
        
        // Stop the game for the user, but let animation continue to collapse point visually
    };

    const BetButton = () => {
        switch (gameState) {
            case 'betting':
                return (
                    <Button className="w-full h-16 text-xl font-bold bg-green-500 hover:bg-green-600 text-white" onClick={handleBet}>
                        <Play className="mr-2"/> Bet
                    </Button>
                );
            case 'spinning':
                 return (
                    <Button
                        className="w-full h-16 text-xl font-bold bg-purple-500 hover:bg-purple-600 text-white"
                        onClick={() => handleCashOut()}
                        disabled={hasCashedOutRef.current}
                    >
                        {hasCashedOutRef.current ? `Cashed Out` : `Cash Out ₹${(betAmount * currentMultiplier).toFixed(2)}`}
                    </Button>
                );
            case 'collapsed':
                 return (
                    <Button className="w-full h-16 text-xl font-bold bg-gray-500" disabled>
                        Collapsed
                    </Button>
                );
        }
    }

    return (
        <div className="bg-[#1a1b2d] text-white min-h-screen flex flex-col font-body">
            <header className="bg-black/30 p-4 flex items-center justify-between sticky top-0 z-10 shadow-md backdrop-blur-sm">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-xl font-bold">VORTEX</h1>
                 <Button variant="ghost" size="icon" className="text-white">
                    <HelpCircle className="h-6 w-6" />
                </Button>
            </header>
            
            <main className="flex-grow flex flex-col items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/40 via-transparent to-transparent"></div>
                
                <VortexDisplay multiplier={currentMultiplier} gameState={gameState}/>
            </main>
            
            <div className="sticky bottom-0 p-4 bg-[#111221]/80 backdrop-blur-sm border-t-2 border-purple-500/20">
                <div className="w-full max-w-md mx-auto space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <Label htmlFor="bet-amount" className="text-xs text-muted-foreground">Bet Amount</Label>
                            <Input
                                id="bet-amount"
                                type="number"
                                value={betAmount}
                                onChange={e => setBetAmount(parseFloat(e.target.value))}
                                disabled={gameState !== 'betting'}
                                className="bg-black/30 border-purple-500/30 text-white"
                            />
                        </div>
                        <div>
                            <Label htmlFor="cashout-multiplier" className="text-xs text-muted-foreground">Auto Cash Out</Label>
                            <Input
                                id="cashout-multiplier"
                                type="number"
                                value={autoCashOutMultiplier}
                                onChange={e => setAutoCashOutMultiplier(parseFloat(e.target.value))}
                                disabled={gameState !== 'betting' || !useAutoCashOut}
                                className="bg-black/30 border-purple-500/30 text-white"
                            />
                        </div>
                    </div>
                     <div className="flex items-center space-x-2">
                        <Switch id="auto-cashout-switch" checked={useAutoCashOut} onCheckedChange={setUseAutoCashOut} disabled={gameState !== 'betting'}/>
                        <Label htmlFor="auto-cashout-switch">Enable Auto Cash Out</Label>
                    </div>

                    <BetButton />
                </div>
            </div>
        </div>
    );
}

    
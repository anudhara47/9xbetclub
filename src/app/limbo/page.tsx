
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Plus, Minus, Copy, RefreshCw, History, Play } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';
import { cn } from '@/lib/utils';

const RocketIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-24 h-24 text-red-500">
        <path d="M13.63,3.63a2,2,0,0,0-3.26,0L6.2,8.44a2.4,2.4,0,0,0,0,2.83l6.5,6.5a2,2,0,0,0,2.83,0l4.81-4.81a2,2,0,0,0,0-2.83ZM10.5,14a.5.5,0,0,1,0-.71l3-3a.5.5,0,0,1,.71.71l-3,3A.5.5,0,0,1,10.5,14Z" opacity=".5"/>
        <path d="M19.78,11.37a2,2,0,0,0-2.83,0l-1,1L12.5,9a.5.5,0,0,0-.71,0l-3,3a.5.5,0,0,0,0,.71l3.44,3.44-1.25,1.25a2,2,0,0,0,0,2.83l.88.88A4.4,4.4,0,0,0,16.5,22a4.5,4.5,0,0,0,4.24-2.76,2.5,2.5,0,0,0,.19-1.24.5.5,0,0,0-.5-.5,2.4,2.4,0,0,1-3.39-3.39l.88.88a.5.5,0,0,0,.71,0l1.25-1.25,3.44,3.44a.5.5,0,0,0,.71,0l3-3a.5.5,0,0,0,0-.71Z" transform="translate(0 -0.5)"/>
        <path d="M12.75,2.5a.75.75,0,0,0-1.5,0V6.3a.75.75,0,0,0,1.5,0Z"/>
        <path d="M18.62,5.38a.75.75,0,0,0-1.06,0l-2,2a.75.75,0,0,0,1.06,1.06l2-2A.75.75,0,0,0,18.62,5.38Z"/>
        <path d="M5.38,18.62a.75.75,0,0,0,0-1.06l-2-2a.75.75,0,0,0-1.06,1.06l2,2A.75.75,0,0,0,5.38,18.62Z"/>
    </svg>
)

export default function LimboPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance, isLoaded } = useBalance();

    const [betAmount, setBetAmount] = useState(10.00);
    const [targetMultiplier, setTargetMultiplier] = useState(2.00);
    const [resultMultiplier, setResultMultiplier] = useState(1.00);
    const [gameState, setGameState] = useState<'betting' | 'playing' | 'finished'>('betting');
    const [isWin, setIsWin] = useState(false);
    
    const countUpRef = useRef<NodeJS.Timeout | null>(null);

    const handleBet = () => {
        if ((balance ?? 0) < betAmount) {
            toast({ variant: 'destructive', title: 'Insufficient balance' });
            return;
        }
        if (targetMultiplier <= 1.00) {
            toast({ variant: 'destructive', title: 'Invalid Multiplier', description: 'Target multiplier must be greater than 1.00x.' });
            return;
        }
        
        updateBalance(prev => prev - betAmount);
        setGameState('playing');
        
        const finalMultiplier = parseFloat((Math.random() * 10).toFixed(2));
        const duration = 2000;
        const startTime = Date.now();

        countUpRef.current = setInterval(() => {
            const elapsedTime = Date.now() - startTime;
            const progress = Math.min(elapsedTime / duration, 1);
            const currentDisplayMultiplier = 1.00 + progress * (finalMultiplier - 1.00);
            
            setResultMultiplier(parseFloat(currentDisplayMultiplier.toFixed(2)));

            if (progress === 1) {
                if (countUpRef.current) clearInterval(countUpRef.current);
                setResultMultiplier(finalMultiplier);
                
                const win = finalMultiplier >= targetMultiplier;
                setIsWin(win);
                
                if(win) {
                    const winnings = betAmount * targetMultiplier;
                    updateBalance(prev => prev + winnings);
                    toast({
                        title: 'You Won!',
                        description: `You cashed out at ${targetMultiplier.toFixed(2)}x and won ₹${winnings.toFixed(2)}`,
                    });
                } else {
                     toast({
                        variant: 'destructive',
                        title: 'You Lost!',
                        description: `The rocket stopped at ${finalMultiplier.toFixed(2)}x.`,
                    });
                }
                setGameState('finished');
            }
        }, 16);
    };

    const handleBetAgain = () => {
        setResultMultiplier(1.00);
        setGameState('betting');
    }
    
    const adjustBetAmount = (operation: 'add' | 'subtract' | 'half' | 'double' | 'max') => {
        setBetAmount(prev => {
            if (operation === 'add') return prev + 10;
            if (operation === 'subtract') return Math.max(1, prev - 10);
            if (operation === 'half') return Math.max(1, parseFloat((prev / 2).toFixed(2)));
            if (operation === 'double') return prev * 2;
            if (operation === 'max') return balance ?? 0;
            return prev;
        })
    };

    const adjustTargetMultiplier = (operation: 'add' | 'subtract') => {
        setTargetMultiplier(prev => {
            const newMultiplier = operation === 'add' ? prev + 0.1 : prev - 0.1;
            return parseFloat(Math.max(1.01, newMultiplier).toFixed(2));
        })
    }


    return (
        <div className="bg-[#0f1923] text-white min-h-screen flex flex-col font-body">
            <header className="bg-black/30 p-4 flex items-center justify-between sticky top-0 z-10 shadow-md backdrop-blur-sm">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-xl font-bold">LIMBO</h1>
                <div className="flex items-center gap-2 bg-black/50 px-3 py-1.5 rounded-full border border-yellow-400/50">
                    <span className="text-yellow-400 font-bold">₹{(balance ?? 0).toFixed(2)}</span>
                     <Button variant="ghost" size="icon" className="text-white w-6 h-6">
                        <Plus className="h-4 w-4" />
                    </Button>
                </div>
            </header>
            
            <main className="flex-grow flex flex-col items-center justify-center p-4 relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/50 to-transparent"></div>
                <div className="absolute top-10 left-10 w-20 h-20 bg-blue-300/20 rounded-full blur-xl"></div>
                <div className="absolute bottom-20 right-5 w-32 h-32 bg-purple-400/20 rounded-full blur-2xl"></div>

                <Card className="w-full max-w-sm bg-black/20 backdrop-blur-sm border-white/10 shadow-lg z-10">
                    <CardContent className="p-4 space-y-4">
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span>Encrypted Result: 8905fa7...</span>
                            <div className="flex gap-2">
                                <Copy className="h-4 w-4 cursor-pointer" />
                                <RefreshCw className="h-4 w-4 cursor-pointer" />
                            </div>
                        </div>

                        <div className="text-center py-8">
                             <div className="relative w-24 h-24 mx-auto mb-4">
                                <div className={cn(
                                    "absolute inset-0 transition-transform duration-1000 ease-out",
                                    gameState === 'playing' ? `translate-y-[-150px] scale-50 opacity-0` : 'translate-y-0'
                                )}>
                                    <RocketIcon />
                                </div>
                            </div>
                            <p className={cn(
                                "text-6xl font-bold tracking-tighter transition-colors duration-500",
                                gameState === 'finished' && (isWin ? 'text-green-400' : 'text-red-500')
                            )}>
                                {resultMultiplier.toFixed(2)}x
                            </p>
                        </div>
                        
                         <div className="space-y-2">
                            <Label>Target Multiplier</Label>
                            <div className="flex items-center gap-2">
                                <Button size="icon" variant="secondary" onClick={() => adjustTargetMultiplier('subtract')} disabled={gameState !== 'betting'}><Minus/></Button>
                                <Input 
                                    type="number"
                                    value={targetMultiplier}
                                    onChange={e => setTargetMultiplier(parseFloat(e.target.value))}
                                    className="flex-grow text-center text-lg h-12 bg-black/30 border-white/20"
                                    disabled={gameState !== 'betting'}
                                />
                                <Button size="icon" variant="secondary" onClick={() => adjustTargetMultiplier('add')} disabled={gameState !== 'betting'}><Plus/></Button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Bet Amount</Label>
                            <div className="flex items-center gap-2">
                                <Button size="icon" variant="secondary" onClick={() => adjustBetAmount('subtract')} disabled={gameState !== 'betting'}><Minus/></Button>
                                <Input 
                                    type="number"
                                    value={betAmount}
                                    onChange={e => setBetAmount(parseFloat(e.target.value))}
                                    className="flex-grow text-center text-lg h-12 bg-black/30 border-white/20"
                                    disabled={gameState !== 'betting'}
                                />
                                <Button size="icon" variant="secondary" onClick={() => adjustBetAmount('add')} disabled={gameState !== 'betting'}><Plus/></Button>
                            </div>
                        </div>
                        <div className="grid grid-cols-4 gap-2">
                            {[10, 50, 100, 500].map(amount => (
                                 <Button key={amount} variant="secondary" onClick={() => setBetAmount(amount)} disabled={gameState !== 'betting'}>
                                    {amount}
                                </Button>
                            ))}
                        </div>

                        {gameState === 'betting' ? (
                             <Button className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg flex items-center gap-2" onClick={handleBet}>
                                <Play className="h-6 w-6"/>
                                Bet
                            </Button>
                        ) : (
                             <Button className="w-full h-14 text-lg font-bold bg-gray-500 hover:bg-gray-600 text-white shadow-lg" onClick={handleBetAgain} disabled={gameState === 'playing'}>
                                {gameState === 'playing' ? 'Playing...' : 'Bet Again'}
                            </Button>
                        )}
                        
                    </CardContent>
                </Card>
                
                <div className="w-full max-w-sm flex justify-between items-center mt-4 text-sm z-10">
                    <Button variant="ghost"><History className="mr-2 h-4 w-4"/>My Bets</Button>
                     <span>Balance: ₹{(balance ?? 0).toFixed(2)}</span>
                </div>
            </main>
        </div>
    );
}

    
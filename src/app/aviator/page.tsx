
"use client";

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, HelpCircle, History, Volume2, Trophy, BarChart2, Plane, Minus, Plus } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import Image from 'next/image';

type GameState = 'waiting' | 'betting' | 'flying' | 'cashedOut';
type BetState = 'idle' | 'placed' | 'cashedOut';

interface Bet {
    id: number;
    amount: number;
    state: BetState;
    cashOutMultiplier?: number;
}

interface HistoryItem {
    id: string;
    multiplier: number;
}

const BetControl = ({ 
    bet, 
    setBet, 
    onPlaceBet,
    onCashOut,
    onCancel,
    isBettingPhase,
    isFlying,
    balance
}: {
    bet: Bet;
    setBet: React.Dispatch<React.SetStateAction<Bet>>;
    onPlaceBet: () => void;
    onCashOut: () => void;
    onCancel: () => void;
    isBettingPhase: boolean;
    isFlying: boolean;
    balance: number;
}) => {
    const quickBetAmounts = [10, 100, 500, 1000];

    const handleAmountChange = (newAmount: number) => {
        if (newAmount > 0 && newAmount <= balance) {
            setBet(prev => ({...prev, amount: newAmount}));
        }
    };
    
    const getButton = () => {
        if (bet.state === 'placed') {
            if (isFlying) {
                return <Button className="w-full h-full text-xl font-bold bg-yellow-500 hover:bg-yellow-600 text-white" onClick={onCashOut}>CASHOUT</Button>
            }
            return <Button className="w-full h-full text-xl font-bold bg-red-500 hover:bg-red-600 text-white" onClick={onCancel}>CANCEL</Button>
        }
        if (bet.state === 'cashedOut') {
            return <Button className="w-full h-full text-xl font-bold bg-purple-500 text-white" disabled>CASHED OUT</Button>
        }
        return <Button className="w-full h-full text-xl font-bold bg-green-500 hover:bg-green-600 text-white" disabled={!isBettingPhase} onClick={onPlaceBet}>BET</Button>
    }

    return (
        <div className="bg-card/80 p-3 rounded-lg shadow-inner space-y-3">
             <div className="flex items-center justify-between">
                <Tabs defaultValue="bet" className="w-auto">
                    <TabsList className="grid w-full grid-cols-2 h-8 text-xs p-0.5">
                        <TabsTrigger value="bet" className="text-xs px-4">Bet</TabsTrigger>
                        <TabsTrigger value="auto" className="text-xs px-4">Auto</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            <div className="flex items-center gap-2">
                <div className="flex items-center bg-background rounded-lg p-1 flex-grow">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleAmountChange(bet.amount - 10)} disabled={bet.state !== 'idle'}><Minus/></Button>
                    <input type="number" value={bet.amount.toFixed(2)} onChange={(e) => handleAmountChange(Number(e.target.value))} className="w-full bg-transparent text-center font-bold text-lg" disabled={bet.state !== 'idle'} />
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleAmountChange(bet.amount + 10)} disabled={bet.state !== 'idle'}><Plus/></Button>
                </div>
                <div className="w-36 h-12">
                   {getButton()}
                </div>
            </div>
            <div className="grid grid-cols-4 gap-2">
                {quickBetAmounts.map(amount => (
                     <Button key={amount} variant="secondary" size="sm" className="text-xs" onClick={() => handleAmountChange(amount)} disabled={bet.state !== 'idle'}>
                        {amount}
                    </Button>
                ))}
            </div>
        </div>
    )
}

export default function AviatorPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [balance, setBalance] = useState(268.06);
    const [gameState, setGameState] = useState<GameState>('waiting');
    const [multiplier, setMultiplier] = useState(1.00);
    const [history, setHistory] = useState<HistoryItem[]>([]);
    const [bet1, setBet1] = useState<Bet>({id: 1, amount: 10, state: 'idle'});
    const [bet2, setBet2] = useState<Bet>({id: 2, amount: 10, state: 'idle'});
    
    const planeRef = useRef<HTMLDivElement>(null);
    const animationFrameRef = useRef<number>();

    const startRound = () => {
        setGameState('flying');
        setMultiplier(1.00);
        if (planeRef.current) {
            planeRef.current.style.bottom = '0%';
            planeRef.current.style.opacity = '1';
        }
    };

    const endRound = (finalMultiplier: number) => {
        setGameState('cashedOut');
        if (planeRef.current) {
            planeRef.current.style.opacity = '0';
        }
        setHistory(prev => [{ id: new Date().getTime().toString(), multiplier: finalMultiplier }, ...prev.slice(0, 14)]);
        
        const processBet = (bet: Bet, setBet: React.Dispatch<React.SetStateAction<Bet>>) => {
            if (bet.state === 'cashedOut' && bet.cashOutMultiplier) {
                 const winnings = bet.amount * bet.cashOutMultiplier;
                 setBalance(prev => prev + winnings);
                 toast({title: "You Won!", description: `Cashed out at ${bet.cashOutMultiplier.toFixed(2)}x and won ₹${winnings.toFixed(2)}`});
            } else if (bet.state === 'placed') {
                toast({variant: "destructive", title: "Flew Away!", description: `You lost your bet of ₹${bet.amount.toFixed(2)}`});
            }
             setBet(prev => ({...prev, state: 'idle'}));
        }
        
        processBet(bet1, setBet1);
        processBet(bet2, setBet2);

        setTimeout(() => {
            setGameState('waiting');
            setMultiplier(1.00);
        }, 3000); // Wait 3s before new round
    };

    const gameLoop = useCallback(() => {
        if (gameState !== 'flying') return;

        const crashMultiplier = 2 + Math.random() * 8; // Random crash between 2x and 10x for demo

        setMultiplier(prev => {
            // Simulate a logarithmic increase for the multiplier
            const newMultiplier = prev + 0.01 * (Math.pow(1.05, prev));
            
            if (newMultiplier >= 1000 || newMultiplier > crashMultiplier) {
                endRound(newMultiplier);
                return newMultiplier;
            }

            // Update plane position
            if(planeRef.current) {
                 // The plane moves from 0% (bottom) to 90% (top) of the container height.
                 // The progress is mapped logarithmically to the multiplier up to 1000x.
                 const progress = Math.log(newMultiplier) / Math.log(1000); // Normalize based on 1000x
                 planeRef.current.style.bottom = `${Math.min(progress * 100, 90)}%`;
            }
            
            return newMultiplier;
        });

        animationFrameRef.current = requestAnimationFrame(gameLoop);
    }, [gameState, endRound]);

    useEffect(() => {
        if (gameState === 'flying') {
            animationFrameRef.current = requestAnimationFrame(gameLoop);
        } else {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        }

        return () => {
            if (animationFrameRef.current) cancelAnimationFrame(animationFrameRef.current);
        };
    }, [gameState, gameLoop]);
    
     useEffect(() => {
        const waitingTimer = setInterval(() => {
            if (gameState === 'waiting') {
                setGameState('betting');
                setTimeout(() => {
                    startRound();
                }, 5000); // 5s betting time
            }
        }, 8000); // 8s total cycle time (3s cashout + 5s betting)

        return () => clearInterval(waitingTimer);
    }, [gameState]);

    const handlePlaceBet = (bet: Bet, setBet: React.Dispatch<React.SetStateAction<Bet>>) => {
        if (balance >= bet.amount && bet.state === 'idle' && gameState === 'betting') {
            setBalance(prev => prev - bet.amount);
            setBet(prev => ({...prev, state: 'placed'}));
        }
    }

    const handleCashOut = (bet: Bet, setBet: React.Dispatch<React.SetStateAction<Bet>>) => {
         if (bet.state === 'placed' && gameState === 'flying') {
            setBet(prev => ({...prev, state: 'cashedOut', cashOutMultiplier: multiplier}));
        }
    }
    
    const handleCancelBet = (bet: Bet, setBet: React.Dispatch<React.SetStateAction<Bet>>) => {
        if (bet.state === 'placed' && gameState === 'betting') {
            setBalance(prev => prev + bet.amount);
            setBet(prev => ({...prev, state: 'idle'}));
        }
    }

    const renderGameState = () => {
        if (gameState === 'flying') {
            return <div className="text-5xl font-bold text-white drop-shadow-lg animate-pulse">{multiplier.toFixed(2)}x</div>;
        }
        if (gameState === 'cashedOut') {
            return <div className="text-5xl font-bold text-red-500 drop-shadow-lg">FLEW AWAY! @ {multiplier.toFixed(2)}x</div>;
        }
        return <div className="text-2xl font-semibold text-white/80 drop-shadow-lg">Waiting for next round...</div>;
    };


    return (
        <div className="bg-gray-900 text-white min-h-screen font-body flex flex-col">
            <header className="bg-card/80 p-2 flex items-center justify-between sticky top-0 z-10 shadow-sm backdrop-blur-sm">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <div className="text-xl font-bold text-white">
                    Aviator
                </div>
                <div className="flex items-center gap-2 text-yellow-400 font-bold bg-black/30 px-3 py-1.5 rounded-full">
                    <Trophy className="h-5 w-5"/>
                     <span>₹{balance.toFixed(2)}</span>
                </div>
            </header>

            <div className="flex-grow flex flex-col p-2 space-y-2">
                <div className="flex items-center justify-center gap-2 overflow-x-auto p-2 bg-black/20 rounded-md">
                   {history.map((item, index) => (
                       <span key={`${item.id}-${index}`} className={`px-2 py-1 rounded-md text-xs font-bold ${item.multiplier < 2 ? 'text-blue-400' : item.multiplier < 5 ? 'text-purple-400' : 'text-pink-400'}`}>
                           {item.multiplier.toFixed(2)}x
                       </span>
                   ))}
                </div>

                 <Card className="flex-grow w-full max-w-full mx-auto bg-black/40 border-purple-500/20 flex items-center justify-center relative overflow-hidden aspect-[4/6] md:aspect-video">
                     <Image
                        src="https://placehold.co/400x600.png"
                        alt="Game background"
                        layout="fill"
                        objectFit="cover"
                        className="opacity-20"
                        data-ai-hint="night sky stars"
                    />
                    <div ref={planeRef} className="absolute transition-all duration-200 ease-linear" style={{left: '50%', transform: 'translateX(-50%)', bottom: '0%', opacity: 0}}>
                        <Plane className={`h-12 w-12 text-red-500 -rotate-90 drop-shadow-lg ${gameState === 'flying' && 'animate-bounce'}`} />
                    </div>
                    <div className="z-10 text-center">
                        {renderGameState()}
                    </div>
                </Card>

                <div className="space-y-2">
                    <BetControl 
                        bet={bet1} 
                        setBet={setBet1}
                        onPlaceBet={() => handlePlaceBet(bet1, setBet1)}
                        onCashOut={() => handleCashOut(bet1, setBet1)}
                        onCancel={() => handleCancelBet(bet1, setBet1)}
                        isBettingPhase={gameState === 'betting'}
                        isFlying={gameState === 'flying'}
                        balance={balance}
                    />
                    <BetControl 
                        bet={bet2} 
                        setBet={setBet2}
                        onPlaceBet={() => handlePlaceBet(bet2, setBet2)}
                        onCashOut={() => handleCashOut(bet2, setBet2)}
                        onCancel={() => handleCancelBet(bet2, setBet2)}
                        isBettingPhase={gameState === 'betting'}
                        isFlying={gameState === 'flying'}
                        balance={balance}
                    />
                </div>

                <Tabs defaultValue="all-bets" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="all-bets">All Bets</TabsTrigger>
                        <TabsTrigger value="my-bets">My Bets</TabsTrigger>
                        <TabsTrigger value="top">Top</TabsTrigger>
                    </TabsList>
                    <TabsContent value="all-bets" className="bg-card/60 p-2 rounded-b-md max-h-48 overflow-y-auto">
                         <div className="text-center py-8 text-sm text-muted-foreground">No bets yet for this round.</div>
                    </TabsContent>
                    <TabsContent value="my-bets" className="bg-card/60 p-2 rounded-b-md max-h-48 overflow-y-auto">
                        <div className="text-center py-8 text-sm text-muted-foreground">You haven't placed any bets.</div>
                    </TabsContent>
                     <TabsContent value="top" className="bg-card/60 p-2 rounded-b-md max-h-48 overflow-y-auto">
                         <div className="text-center py-8 text-sm text-muted-foreground">No top bets available.</div>
                    </TabsContent>
                </Tabs>

            </div>
        </div>
    );
}

    

    

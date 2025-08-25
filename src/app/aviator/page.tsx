
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RefreshCw, ArrowLeftRight, DollarSign, Plane } from 'lucide-react';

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

    const [betAmount, setBetAmount] = useState(10.00);
    const [isBetPlaced, setIsBetPlaced] = useState(false);
    const [currentBet, setCurrentBet] = useState<number | null>(null);
    
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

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
        // Generate a random crash point with a wider distribution for more variance
        const newCrashPoint = parseFloat((1 + Math.random() * 99).toFixed(2));
        setCrashPoint(newCrashPoint);
        
        // If a bet was placed, it is now active for the new round
        if (isBetPlaced) {
            setCurrentBet(betAmount);
        } else {
            setCurrentBet(null);
        }
    };
    
    const handlePlaceBet = () => {
        if (gameState !== 'waiting') {
            return;
        }
        if (betAmount > balance) {
            return;
        }
        
        if (!isBetPlaced) {
            setBalance(prev => prev - betAmount);
        }

        setIsBetPlaced(true);
    };

    const handleCancelBet = () => {
        if (gameState !== 'waiting' || !isBetPlaced) {
            return;
        }
        setBalance(prev => prev + betAmount);
        setIsBetPlaced(false);
    };

    const handleCashOut = () => {
        if(gameState === 'counting' && currentBet !== null) {
            const winnings = currentBet * multiplier;
            setBalance(prev => prev + winnings);
            setCurrentBet(null);
        }
    };
    
    const adjustBetAmount = (operation: 'half' | 'double' | 'max') => {
        if (operation === 'half') {
            setBetAmount(prev => Math.max(1, prev / 2));
        } else if (operation === 'double') {
            setBetAmount(prev => Math.min(balance, prev * 2));
        } else if (operation === 'max') {
            setBetAmount(balance);
        }
    }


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
            const tick = () => {
                setMultiplier(prev => {
                    const newMultiplier = parseFloat((prev + 0.01).toFixed(2));
                    if (newMultiplier >= crashPoint) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        setGameState('crashed');
                        return crashPoint;
                    }
                    if (newMultiplier >= 10000) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        setGameState('crashed');
                        return 10000;
                    }
                    return newMultiplier;
                });
            };

            const getDelay = () => (multiplier < 10 ? 50 : 25);

            intervalRef.current = setInterval(tick, getDelay());

            return () => {
                if (intervalRef.current) clearInterval(intervalRef.current);
            };
        }
    }, [gameState, crashPoint, multiplier]);


    // Crashed state logic
    useEffect(() => {
        if (gameState === 'crashed') {
            setHistory(prevHistory => [
                { id: roundId, multiplier: multiplier },
                ...prevHistory
            ].slice(0, 10));
            
            setIsBetPlaced(false);
            setCurrentBet(null);

            const timer = setTimeout(() => {
                startNewRound();
            }, 3000); 
            return () => clearTimeout(timer);
        }
    }, [gameState, roundId, multiplier]);


    const renderContent = () => {
        const maxMultiplierForAnim = 15;
        const normalizedMultiplier = Math.min(multiplier, maxMultiplierForAnim);
        const planePosition = 90 - ((normalizedMultiplier - 1) / (maxMultiplierForAnim - 1)) * 80;

        switch(gameState) {
            case 'waiting':
                return (
                    <div className="text-center">
                        <p className="text-2xl font-semibold text-gray-400">Next round in...</p>
                        <p className="text-6xl font-bold text-white">{waitTimer}</p>
                    </div>
                );
            case 'counting':
                 return (
                    <div className="relative w-full h-full overflow-hidden">
                        <Plane 
                            className="h-8 w-8 text-white absolute transition-all duration-100 ease-linear"
                            style={{ 
                                left: '50%', 
                                top: `${planePosition}%`, 
                                transform: 'translateX(-50%) translateY(-50%) rotate(-45deg)' 
                            }} 
                        />
                        <p className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-7xl font-bold text-green-400">{multiplier.toFixed(2)}x</p>
                    </div>
                 );
            case 'crashed':
                return (
                    <div className="text-center">
                        <p className="text-3xl font-semibold text-red-500">Crashed!</p>
                        <p className="text-6xl font-bold text-red-600">{multiplier.toFixed(2)}x</p>
                    </div>
                );
        }
    }
    
    const betButtonText = () => {
        if (gameState === 'counting' && currentBet !== null) return `Cash Out ₹${(currentBet * multiplier).toFixed(2)}`;
        if (gameState === 'counting' && currentBet === null) return 'Waiting for next round';
        if (isBetPlaced) return 'Cancel';
        return 'Bet';
    }
    
    const betButtonAction = () => {
        if (gameState === 'counting' && currentBet !== null) return handleCashOut;
        if (isBetPlaced) return handleCancelBet;
        return handlePlaceBet;
    }

    const getBetButtonColor = () => {
        if (gameState === 'counting' && currentBet !== null) return 'bg-orange-500 hover:bg-orange-600';
        if (isBetPlaced) return 'bg-red-500 hover:bg-red-600';
        return 'bg-green-500 hover:bg-green-600';
    }

    const isBetButtonDisabled = () => {
        if (gameState === 'counting' && currentBet === null) return true;
        if (gameState === 'crashed') return true;
        if (isBetPlaced && gameState === 'counting') return false; // This is the cashout case
        if (!isBetPlaced && gameState === 'counting') return true; // Cannot place new bet mid-round
        return false;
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

            <Card className="w-full max-w-[600px] h-[300px] border-2 border-white bg-black mb-4">
                <CardContent className="h-full flex flex-col items-center justify-center relative p-0">
                    {renderContent()}
                    <div className="absolute bottom-2 left-2 text-xs text-gray-500 font-mono">
                        Round ID: {roundId}
                    </div>
                </CardContent>
            </Card>

            <Card className="w-full max-w-[600px] bg-secondary/30 border-primary/20 mb-4">
                <CardContent className="p-2">
                    <p className="text-sm text-muted-foreground mb-2 text-center">Recent Crashes</p>
                    <div className="flex items-center justify-center gap-2 overflow-x-auto p-2 bg-black/20 rounded-md">
                       {history.map((item, index) => (
                           <span key={`${item.id}-${index}`} className={`px-2 py-1 rounded-md text-xs font-bold ${item.multiplier < 2 ? 'text-blue-400' : item.multiplier < 5 ? 'text-purple-400' : 'text-pink-400'}`}>
                               {item.multiplier.toFixed(2)}x
                           </span>
                       ))}
                    </div>
                </CardContent>
            </Card>
            
            <Card className="w-full max-w-[600px] bg-secondary/30 border-primary/20">
                <CardContent className="p-4 space-y-4">
                    <div className="space-y-4">
                        <div className="bg-card p-4 rounded-lg space-y-3">
                             <div className="relative">
                                <Input 
                                    type="number" 
                                    value={betAmount.toFixed(2)}
                                    onChange={(e) => setBetAmount(parseFloat(e.target.value) || 0)}
                                    className="pr-12 text-lg h-12"
                                    disabled={isBetPlaced && gameState !== 'crashed'}
                                />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <Button size="sm" variant="outline" onClick={() => setBetAmount(100)} disabled={isBetPlaced}>100</Button>
                                <Button size="sm" variant="outline" onClick={() => setBetAmount(500)} disabled={isBetPlaced}>500</Button>
                                <Button size="sm" variant="outline" onClick={() => setBetAmount(1000)} disabled={isBetPlaced}>1k</Button>
                                <Button size="sm" variant="outline" onClick={() => setBetAmount(5000)} disabled={isBetPlaced}>5k</Button>
                            </div>
                             <div className="grid grid-cols-3 gap-2">
                                <Button size="sm" variant="secondary" onClick={() => adjustBetAmount('half')} disabled={isBetPlaced}>1/2</Button>
                                <Button size="sm" variant="secondary" onClick={() => adjustBetAmount('double')} disabled={isBetPlaced}>2x</Button>
                                <Button size="sm" variant="secondary" onClick={() => adjustBetAmount('max')} disabled={isBetPlaced}>Max</Button>
                            </div>
                            <Button 
                                className={`w-full h-14 text-lg font-bold text-white shadow-lg transition-colors duration-200 ${getBetButtonColor()}`}
                                onClick={betButtonAction()}
                                disabled={isBetButtonDisabled()}
                            >
                                {betButtonText()}
                            </Button>
                        </div>

                         <div className="bg-card p-4 rounded-lg space-y-3 flex flex-col justify-between opacity-50">
                            <div className="relative">
                                <Input type="number" placeholder="10.00" className="pr-12 text-lg h-12" disabled />
                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <Button size="sm" variant="outline" disabled>100</Button>
                                <Button size="sm" variant="outline" disabled>500</Button>
                                <Button size="sm" variant="outline" disabled>1k</Button>
                                <Button size="sm" variant="outline" disabled>5k</Button>
                            </div>
                             <div className="grid grid-cols-3 gap-2">
                                <Button size="sm" variant="secondary" disabled>1/2</Button>
                                <Button size="sm" variant="secondary" disabled>2x</Button>
                                <Button size="sm" variant="secondary" disabled>Max</Button>
                            </div>
                            <Button className="w-full h-14 text-lg font-bold text-white shadow-lg bg-green-500" disabled>
                                Bet
                            </Button>
                        </div>
                    </div>
                </CardContent>
            </Card>

        </div>
    );
};


export default function AviatorPage() {
    return <CrashGame />;
}

    
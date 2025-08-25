
"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, ArrowLeftRight, DollarSign, Plane, User, Users } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';

interface BetState {
    betAmount: number;
    isBetPlaced: boolean;
    currentBet: number | null;
}

const CrashGame = () => {
    const router = useRouter();
    const [gameState, setGameState] = useState<'waiting' | 'counting' | 'crashed'>('waiting');
    const [multiplier, setMultiplier] = useState(1.00);
    const [crashPoint, setCrashPoint] = useState(1.00);
    const [waitTimer, setWaitTimer] = useState(10);
    const [roundId, setRoundId] = useState('');
    const { balance, updateBalance, isLoaded } = useBalance();
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [history, setHistory] = useState<{ id: string, multiplier: number, timestamp: number }[]>([]);

    const [bet1, setBet1] = useState<BetState>({ betAmount: 10.00, isBetPlaced: false, currentBet: null });
    const [bet2, setBet2] = useState<BetState>({ betAmount: 10.00, isBetPlaced: false, currentBet: null });
    
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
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
        const newCrashPoint = parseFloat((1 + Math.random() * 99).toFixed(2));
        setCrashPoint(newCrashPoint);
        if (bet1.isBetPlaced) { setBet1(prev => ({...prev, currentBet: prev.betAmount})); }
        else { setBet1(prev => ({...prev, currentBet: null})); }
        if (bet2.isBetPlaced) { setBet2(prev => ({...prev, currentBet: prev.betAmount})); }
        else { setBet2(prev => ({...prev, currentBet: null})); }
    };
    
    const handlePlaceBet = (betIndex: 1 | 2) => {
        const betState = betIndex === 1 ? bet1 : bet2;
        const setBetState = betIndex === 1 ? setBet1 : setBet2;

        if (gameState !== 'waiting' && gameState !== 'crashed') return;
        if (betState.betAmount > (balance ?? 0)) return;
        
        if (!betState.isBetPlaced) {
            updateBalance(prev => prev - betState.betAmount);
        }

        setBetState(prev => ({...prev, isBetPlaced: true}));
    };

    const handleCancelBet = (betIndex: 1 | 2) => {
        const betState = betIndex === 1 ? bet1 : bet2;
        const setBetState = betIndex === 1 ? setBet1 : setBet2;

        if ((gameState !== 'waiting' && gameState !== 'crashed') || !betState.isBetPlaced) return;
        updateBalance(prev => prev + betState.betAmount);
        setBetState(prev => ({...prev, isBetPlaced: false}));
    };

    const handleCashOut = (betIndex: 1 | 2) => {
        const betState = betIndex === 1 ? bet1 : bet2;
        const setBetState = betIndex === 1 ? setBet1 : setBet2;

        if(gameState === 'counting' && betState.currentBet !== null) {
            const winnings = betState.currentBet * multiplier;
            updateBalance(prev => prev + winnings);
            setBetState(prev => ({ ...prev, currentBet: null, isBetPlaced: false }));
        }
    };
    
    const adjustBetAmount = (betIndex: 1 | 2, operation: 'half' | 'double' | 'max') => {
        const setBetState = betIndex === 1 ? setBet1 : setBet2;
        const currentBalance = balance ?? 0;
        
        setBetState(prev => {
            let newAmount;
            if (operation === 'half') {
                newAmount = parseFloat(Math.max(1, prev.betAmount / 2).toFixed(2));
            } else if (operation === 'double') {
                newAmount = parseFloat(Math.min(currentBalance, prev.betAmount * 2).toFixed(2));
            } else if (operation === 'max') {
                newAmount = currentBalance;
            } else {
                newAmount = prev.betAmount;
            }
            return { ...prev, betAmount: newAmount };
        });
    }

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const savedHistory = localStorage.getItem('aviatorHistory');
            if (savedHistory) {
                const parsedHistory: { id: string, multiplier: number, timestamp: number }[] = JSON.parse(savedHistory);
                const now = Date.now();
                const twentyFourHours = 24 * 60 * 60 * 1000;
                const recentHistory = parsedHistory.filter(item => now - item.timestamp < twentyFourHours);
                setHistory(recentHistory);
            }
        }
        startNewRound();
    }, []);
    
    useEffect(() => {
        let timer: NodeJS.Timeout;
    
        if (gameState === 'waiting') {
            if (waitTimer > 0) {
                timer = setTimeout(() => setWaitTimer(prev => prev - 1), 1000);
            } else {
                setGameState('counting');
                if (bet1.isBetPlaced) { setBet1(prev => ({ ...prev, currentBet: prev.betAmount })); }
                if (bet2.isBetPlaced) { setBet2(prev => ({ ...prev, currentBet: prev.betAmount })); }
            }
        }
    
        if (gameState === 'counting') {
            const tick = () => {
                setMultiplier(prev => {
                    if (prev >= crashPoint) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        setGameState('crashed');
                        return crashPoint;
                    }
                    const increment = prev < 10 ? 0.01 : 0.05;
                    const newMultiplier = parseFloat((prev + increment).toFixed(2));
                    
                    if (newMultiplier >= crashPoint) {
                        if (intervalRef.current) clearInterval(intervalRef.current);
                        setGameState('crashed');
                        return crashPoint;
                    }
                    return newMultiplier;
                });
            };
    
            const getDelay = () => (multiplier < 10 ? 50 : 25);
            intervalRef.current = setInterval(tick, getDelay());
        }
    
        if (gameState === 'crashed') {
            const newHistoryItem = { id: roundId, multiplier: multiplier, timestamp: Date.now() };
            setHistory(prevHistory => {
                const updatedHistory = [newHistoryItem, ...prevHistory].slice(0, 10);
                if (typeof window !== 'undefined') {
                    localStorage.setItem('aviatorHistory', JSON.stringify(updatedHistory));
                }
                return updatedHistory;
            });
            
            setBet1(prev => ({...prev, isBetPlaced: false, currentBet: null}));
            setBet2(prev => ({...prev, isBetPlaced: false, currentBet: null}));
    
            timer = setTimeout(() => {
                startNewRound();
            }, 3000);
        }
    
        return () => {
            clearTimeout(timer);
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [gameState, waitTimer, crashPoint, bet1.isBetPlaced, bet2.isBetPlaced, bet1.betAmount, bet2.betAmount, roundId, multiplier]);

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
    
    const BetPanel = ({ betState, setBetState, betIndex }: { betState: BetState, setBetState: React.Dispatch<React.SetStateAction<BetState>>, betIndex: 1 | 2 }) => {
        const betButtonText = () => {
            if (gameState === 'counting' && betState.currentBet !== null) return `Cash Out ₹${(betState.currentBet * multiplier).toFixed(2)}`;
            if ((gameState === 'waiting' || gameState === 'crashed') && betState.isBetPlaced) return 'Cancel';
            if (gameState === 'counting' && betState.currentBet === null && betState.isBetPlaced) return 'Waiting for next round';
            return 'Bet';
        }

        const betButtonAction = () => {
            if (gameState === 'counting' && betState.currentBet !== null) return () => handleCashOut(betIndex);
            if ((gameState === 'waiting' || gameState === 'crashed') && betState.isBetPlaced) return () => handleCancelBet(betIndex);
            return () => handlePlaceBet(betIndex);
        }

        const getBetButtonColor = () => {
            if (gameState === 'counting' && betState.currentBet !== null) return 'bg-orange-500 hover:bg-orange-600';
            if ((gameState === 'waiting' || gameState === 'crashed') && betState.isBetPlaced) return 'bg-red-500 hover:bg-red-600';
            return 'bg-green-500 hover:bg-green-600';
        }

        const isBetButtonDisabled = () => {
            if (gameState === 'counting' && betState.currentBet === null && betState.isBetPlaced) return true;
            return false;
        }

        return (
            <div className="bg-card p-4 rounded-lg space-y-3">
                <div className="relative">
                    <Input 
                        type="number" 
                        value={betState.betAmount}
                        onChange={(e) => setBetState(prev => ({...prev, betAmount: parseFloat(e.target.value) || 0}))}
                        className="pr-12 text-lg h-12"
                        disabled={betState.isBetPlaced && gameState !== 'crashed' && gameState !== 'waiting'}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">₹</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                    <Button size="sm" variant="outline" onClick={() => setBetState(prev => ({...prev, betAmount: 100}))} disabled={betState.isBetPlaced}>100</Button>
                    <Button size="sm" variant="outline" onClick={() => setBetState(prev => ({...prev, betAmount: 500}))} disabled={betState.isBetPlaced}>500</Button>
                    <Button size="sm" variant="outline" onClick={() => setBetState(prev => ({...prev, betAmount: 1000}))} disabled={betState.isBetPlaced}>1k</Button>
                    <Button size="sm" variant="outline" onClick={() => setBetState(prev => ({...prev, betAmount: 5000}))} disabled={betState.isBetPlaced}>5k</Button>
                </div>
                 <div className="grid grid-cols-3 gap-2">
                    <Button size="sm" variant="secondary" onClick={() => adjustBetAmount(betIndex, 'half')} disabled={betState.isBetPlaced}>1/2</Button>
                    <Button size="sm" variant="secondary" onClick={() => adjustBetAmount(betIndex, 'double')} disabled={betState.isBetPlaced}>2x</Button>
                    <Button size="sm" variant="secondary" onClick={() => adjustBetAmount(betIndex, 'max')} disabled={betState.isBetPlaced}>Max</Button>
                </div>
                <Button 
                    className={`w-full h-14 text-lg font-bold text-white shadow-lg transition-colors duration-200 ${getBetButtonColor()}`}
                    onClick={betButtonAction()}
                    disabled={isBetButtonDisabled()}
                >
                    {betButtonText()}
                </Button>
            </div>
        );
    }
    
    const allBets = [
        {user: 'Player***123', amount: '₹50.00', multiplier: '2.5x'},
        {user: 'Pro***Gamer', amount: '₹100.00', multiplier: 'Cashed Out'},
        {user: 'Lucky***77', amount: '₹20.00', multiplier: '1.8x'},
        {user: 'High***Roller', amount: '₹500.00', multiplier: 'Waiting...'},
    ];
    
    const myBets = [
        {round: 'R-169...-f8wef', amount: '₹50.00', result: 'Win', winnings: '₹125.00'},
        {round: 'R-169...-a9dfg', amount: '₹100.00', result: 'Loss', winnings: '₹0.00'},
        {round: 'R-169...-s7hyt', amount: '₹20.00', result: 'Win', winnings: '₹36.00'},
    ];


    return (
         <div className="flex flex-col items-center justify-start min-h-screen bg-background p-4 pt-8 pb-16">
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
                        {isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : 'Loading...'}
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
            
            <Card className="w-full max-w-[600px] bg-secondary/30 border-primary/20 mb-4">
                <CardContent className="p-4 space-y-4">
                    <div className="space-y-4">
                        <BetPanel betState={bet1} setBetState={setBet1} betIndex={1} />
                        <BetPanel betState={bet2} setBetState={setBet2} betIndex={2} />
                    </div>
                </CardContent>
            </Card>

            <Card className="w-full max-w-[600px] bg-secondary/30 border-primary/20">
                <Tabs defaultValue="all-bets" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="all-bets"><Users className="mr-2 h-4 w-4"/>All Bets</TabsTrigger>
                        <TabsTrigger value="my-bets"><User className="mr-2 h-4 w-4"/>My Bets</TabsTrigger>
                    </TabsList>
                    <TabsContent value="all-bets">
                        <div className="p-2 space-y-2">
                            <div className="grid grid-cols-3 text-center text-sm font-semibold py-2 bg-black/20 rounded-t-md">
                                <span>User</span>
                                <span>Amount</span>
                                <span>Multiplier</span>
                            </div>
                            {allBets.map((bet, i) => (
                                 <div key={i} className="grid grid-cols-3 text-center text-sm items-center py-2 border-b border-border/50">
                                    <span>{bet.user}</span>
                                    <span>{bet.amount}</span>
                                    <span className={bet.multiplier.includes('Cashed') ? 'text-green-400' : 'text-muted-foreground'}>{bet.multiplier}</span>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                    <TabsContent value="my-bets">
                         <div className="p-2 space-y-2">
                            <div className="grid grid-cols-4 text-center text-sm font-semibold py-2 bg-black/20 rounded-t-md">
                                <span>Round</span>
                                <span>Amount</span>
                                <span>Result</span>
                                <span>Winnings</span>
                            </div>
                            {myBets.map((bet, i) => (
                                 <div key={i} className="grid grid-cols-4 text-center text-xs items-center py-2 border-b border-border/50">
                                    <span className="truncate">{bet.round}</span>
                                    <span>{bet.amount}</span>
                                    <span className={bet.result === 'Win' ? 'text-green-400 font-bold' : 'text-red-400'}>{bet.result}</span>
                                    <span className="font-bold">{bet.winnings}</span>
                                </div>
                            ))}
                        </div>
                    </TabsContent>
                </Tabs>
            </Card>

        </div>
    );
};


export default function AviatorPage() {
    return <CrashGame />;
}

    

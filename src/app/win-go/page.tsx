
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Wallet, RefreshCw, Volume2, HelpCircle, History, Headset, Clock, Trophy, BarChart2, ChevronRight } from 'lucide-react';
import { CountdownTimer } from '@/components/ui/countdown-timer';
import { NumberBall } from '@/components/ui/number-ball';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useBalance } from '@/hooks/use-balance';
import Image from 'next/image';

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

const quickBetAmounts = [10, 20, 50, 100, 200, 500];

type BetType = 'color' | 'number' | 'size';
type BetValue = 'Green' | 'Red' | 'Violet' | number | 'Big' | 'Small';

interface Bet {
    period: string;
    type: BetType;
    value: BetValue;
    amount: number;
}

interface GameResult {
    period: string;
    winningNumber: number;
}

interface BetHistory extends Bet {
    status: 'Win' | 'Loss' | 'Pending';
    winnings: number;
}

type GameHistories = { [key: string]: GameResult[] };
type BetHistories = { [key: string]: BetHistory[] };

const getTimerDuration = (mode: string) => {
    switch(mode) {
        case '1m': return 60;
        case '3m': return 180;
        case '5m': return 300;
        case '30s':
        default:
            return 30;
    }
};

const getRemainingSecondsForMode = (mode: string) => {
    const now = new Date();
    const duration = getTimerDuration(mode);
    const totalSecondsInDay = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const elapsedSecondsInCycle = totalSecondsInDay % duration;
    return duration - elapsedSecondsInCycle;
}

const generatePeriodNumber = (mode: string) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const totalSecondsInDay = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const duration = getTimerDuration(mode);
    const periodCount = Math.floor(totalSecondsInDay / duration) + 1;
    return `${year}${month}${day}${periodCount.toString().padStart(5, '0')}`;
};


export default function WinGoPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance, isLoaded } = useBalance();
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedGameMode, setSelectedGameMode] = useState('30s');
    
    const [gameHistories, setGameHistories] = useState<GameHistories>({});
    const [betHistories, setBetHistories] = useState<BetHistories>({});

    const [selectedBet, setSelectedBet] = useState<{type: BetType | null, value: BetValue | null}>({ type: null, value: null });
    const [betAmount, setBetAmount] = useState<number | ''>(10);
    const [isAwaitingResult, setIsAwaitingResult] = useState(false);
    const [isBettingLocked, setIsBettingLocked] = useState(false);
    const [currentTime, setCurrentTime] = useState("");
    const [period, setPeriod] = useState("");
    const [finalCountdown, setFinalCountdown] = useState(0);
    const [resultPopup, setResultPopup] = useState<{ show: boolean, message: string, emoji: string, amount?: number }>({ show: false, message: '', emoji: '' });

    const [gameHistoryPage, setGameHistoryPage] = useState(0);
    const [myBetsPage, setMyBetsPage] = useState(0);

    const ITEMS_PER_PAGE = 10;
    
    const initializeHistories = () => {
        const histories: GameHistories = {};
        const bets: BetHistories = {};

        gameModes.forEach(mode => {
            const history = [];
            const basePeriod = BigInt(generatePeriodNumber(mode.id)) - 50n;
            for (let i = 49; i >= 0; i--) {
                history.push({
                    period: (basePeriod + BigInt(i)).toString(),
                    winningNumber: Math.floor(Math.random() * 10),
                });
            }
            histories[mode.id] = history;
            bets[mode.id] = [];
        });

        setGameHistories(histories);
        setBetHistories(bets);
    };

    useEffect(() => {
        initializeHistories();
    }, []);
    
    useEffect(() => {
        setPeriod(generatePeriodNumber(selectedGameMode));
        const timer = setInterval(() => {
            const now = new Date();
            const options: Intl.DateTimeFormatOptions = {
                timeZone: 'Asia/Kolkata',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            };
            setCurrentTime(now.toLocaleTimeString('en-IN', options));
        }, 1000);

        setGameHistoryPage(0);
        setMyBetsPage(0);

        return () => clearInterval(timer);
    }, [selectedGameMode]);


    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
        }, 1500);
    };
    
    const handleSelectBet = (type: BetType, value: BetValue) => {
        if (isBettingLocked) {
            toast({ variant: 'destructive', title: "Betting is locked", description: "Please wait for the current round to end."});
            return;
        }
        setSelectedBet({ type, value });
    }
    
    const handlePlaceBet = () => {
        if (isBettingLocked) {
            toast({ variant: 'destructive', title: "Betting is locked", description: "Please wait for the current round to end."});
            return;
        }

        if (!selectedBet.type || selectedBet.value === null) {
            toast({ variant: "destructive", title: "No Bet Selected", description: "Please select a color, number, or size to bet on." });
            return;
        }

        const currentBetAmount = Number(betAmount);
        if (!currentBetAmount || currentBetAmount <= 0) {
            toast({ variant: "destructive", title: "Invalid Amount", description: "Bet amount must be greater than 0." });
           return;
       }

        if ((balance ?? 0) < currentBetAmount) {
            toast({ variant: "destructive", title: "Insufficient Balance", description: "You do not have enough funds to place this bet." });
            return;
        }

        const newBetHistoryItem: BetHistory = { 
            period: period,
            type: selectedBet.type, 
            value: selectedBet.value, 
            amount: currentBetAmount, 
            status: 'Pending', 
            winnings: 0 
        };
        
        setBetHistories(prev => ({...prev, [selectedGameMode]: [newBetHistoryItem, ...(prev[selectedGameMode] || [])]}));
        updateBalance(prev => prev - currentBetAmount);
        
        toast({
          title: "Bet Placed Successfully",
          description: `You bet ₹${currentBetAmount} on ${selectedBet.value}.`,
        });

        setSelectedBet({ type: null, value: null });
        setBetAmount(10);
    };

    const handleTimerTick = (seconds: number) => {
        if (seconds <= 6) {
            if (!isBettingLocked) setIsBettingLocked(true);
            setFinalCountdown(seconds);
        } else {
            if (isBettingLocked) setIsBettingLocked(false);
            if (finalCountdown > 0) setFinalCountdown(0);
        }
    };
    
    const checkWin = (bet: Bet, winningNumber: number): boolean => {
        const winningColor = getNumberColor(winningNumber);
        const winningSize = winningNumber >= 5 ? 'Big' : 'Small';

        switch (bet.type) {
            case 'number':
                return bet.value === winningNumber;
            case 'color':
                if (bet.value === 'Violet' && [0, 5].includes(winningNumber)) return true;
                if (bet.value === 'Green' && getNumberColor(winningNumber) === 'Green' && ![0, 5].includes(winningNumber)) return true;
                if (bet.value === 'Red' && getNumberColor(winningNumber) === 'Red' && ![0, 5].includes(winningNumber)) return true;
                return false;
            case 'size':
                return bet.value === winningSize;
            default:
                return false;
        }
    };
    
    const getMultiplier = (bet: Bet): number => {
        switch (bet.type) {
            case 'number': return 9;
            case 'color':
                if (bet.value === 'Violet') return 4.5;
                return 2;
            case 'size':
            default:
                return 2;
        }
    };

    const getNumberColor = (num: number) => {
        if ([2, 4, 6, 8].includes(num)) return 'Red';
        if ([1, 3, 7, 9].includes(num)) return 'Green';
        if ([0, 5].includes(num)) return 'Violet'; // Special Violet cases, can be red/green too
        return '';
    };

     const getNumberDisplayProperties = (num: number) => {
        const properties: string[] = [];
        if ([0, 5].includes(num)) properties.push('Violet');
        if ([2, 4, 6, 8, 0].includes(num)) properties.push('Red');
        if ([1, 3, 7, 9, 5].includes(num)) properties.push('Green');
        if (num >= 5) properties.push('Big'); else properties.push('Small');
        return properties;
    }

    const handleTimerEnd = useCallback(() => {
        setIsAwaitingResult(true);
        setIsBettingLocked(true);
        setFinalCountdown(0);
        
        const finishedPeriod = period;
        
        setTimeout(() => {
            const winningNumber = Math.floor(Math.random() * 10);
            
            setGameHistories(prev => {
                const newHistory = [{ period: finishedPeriod, winningNumber }, ...(prev[selectedGameMode] || [])];
                return {...prev, [selectedGameMode]: newHistory};
            });
            
            let totalWinnings = 0;
            let hasPlacedBetsForPeriod = false;

            const updatedBetHistory = (betHistories[selectedGameMode] || []).map(bet => {
                if (bet.period === finishedPeriod && bet.status === 'Pending') {
                    hasPlacedBetsForPeriod = true;
                    const isWin = checkWin(bet, winningNumber);
                    if (isWin) {
                        const multiplier = getMultiplier(bet);
                        const winnings = bet.amount * multiplier;
                        totalWinnings += winnings;
                        return { ...bet, status: 'Win' as const, winnings };
                    } else {
                        return { ...bet, status: 'Loss' as const };
                    }
                }
                return bet;
            });
            
            if (hasPlacedBetsForPeriod) {
                if (totalWinnings > 0) {
                    updateBalance(prev => prev + totalWinnings);
                    setResultPopup({ show: true, message: 'You Win!', emoji: '🎉', amount: totalWinnings });
                } else {
                    setResultPopup({ show: true, message: 'You Lose', emoji: '😔' });
                }
                 setTimeout(() => setResultPopup(prev => ({ ...prev, show: false })), 2000);
            }
            
            setBetHistories(prev => ({...prev, [selectedGameMode]: updatedBetHistory}));
            
            setPeriod(generatePeriodNumber(selectedGameMode));
            setIsAwaitingResult(false);
            setIsBettingLocked(false);

        }, 1500);
    }, [period, selectedGameMode, betHistories, updateBalance]);
    
    const timerKey = `${selectedGameMode}-${period}`;
    
    const isBetSelected = (type: BetType, value: BetValue) => {
        return selectedBet.type === type && selectedBet.value === value;
    }
    
    const currentBetHistory = betHistories[selectedGameMode] || [];
    const currentGameHistory = gameHistories[selectedGameMode] || [];

    const paginatedGameHistory = currentGameHistory.slice(gameHistoryPage * ITEMS_PER_PAGE, (gameHistoryPage + 1) * ITEMS_PER_PAGE);
    const totalGameHistoryPages = Math.ceil(currentGameHistory.length / ITEMS_PER_PAGE);

    const paginatedMyBets = currentBetHistory.slice(myBetsPage * ITEMS_PER_PAGE, (myBetsPage + 1) * ITEMS_PER_PAGE);
    const totalMyBetsPages = Math.ceil(currentBetHistory.length / ITEMS_PER_PAGE);

    return (
        <div className="bg-gradient-to-b from-destructive/10 via-background to-background text-foreground min-h-screen font-body relative">
            <header className="bg-destructive/20 text-destructive-foreground p-4 flex items-center justify-between sticky top-0 z-10 shadow-sm backdrop-blur-sm">
                <Button variant="ghost" size="icon" className="text-destructive" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <Image src="/logo.png" alt="9xbetclub logo" width={140} height={40} />
                <div className="flex items-center gap-2">
                     <Button variant="ghost" size="icon" className="text-destructive">
                        <Headset className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" className="text-destructive">
                        <History className="h-6 w-6" />
                    </Button>
                </div>
            </header>

            <div className="flex flex-col items-center py-4">
                <span className="text-sm text-yellow-500">Wallet balance</span>
                <div className="text-2xl font-bold text-yellow-500 mt-1 flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    <span>{isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : 'Loading...'}</span>
                    <RefreshCw 
                        className={`h-4 w-4 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
                        onClick={handleRefreshBalance}
                    />
                </div>
                <div className="grid grid-cols-2 gap-3 mt-4 w-full px-4">
                    <Button className="bg-destructive/80 text-destructive-foreground shadow-lg rounded-full" onClick={() => router.push('/withdraw')}>
                        Withdraw
                    </Button>
                    <Button className="bg-green-500/80 text-white shadow-lg rounded-full" onClick={() => router.push('/deposit')}>
                        Deposit
                    </Button>
                </div>
            </div>

            <main className="p-4 pt-0 space-y-4">
                <div className="flex items-center justify-between bg-card p-2 rounded-full shadow-md">
                    <Button variant="ghost" size="icon" className="rounded-full">
                        <Volume2 className="h-5 w-5" />
                    </Button>
                     <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        <span>{currentTime}</span>
                    </div>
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
                             <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="outline" size="sm" className="rounded-full bg-destructive/20 border-destructive/30 text-destructive-foreground mb-2 text-xs">
                                        <HelpCircle className="h-4 w-4 mr-1" />
                                        How to play
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>How to Play Win Go</DialogTitle>
                                    </DialogHeader>
                                    <div className="space-y-4 text-sm text-muted-foreground">
                                        <p>Win Go is a fast-paced lottery-style game where you predict the outcome of a number draw from 0-9.</p>
                                        <div>
                                            <h3 className="font-semibold text-foreground mb-2">1. Betting on Colors</h3>
                                            <ul className="list-disc list-inside space-y-1">
                                                <li><span className="font-bold text-green-500">Green:</span> If the winning number is 1, 3, 7, or 9. Payout: 2x.</li>
                                                <li><span className="font-bold text-red-500">Red:</span> If the winning number is 2, 4, 6, or 8. Payout: 2x.</li>
                                                <li><span className="font-bold text-violet-500">Violet:</span> If the winning number is 0 or 5. Payout: 4.5x.</li>
                                                <li>If you bet on Green and the result is 5, you get 1.5x. If you bet on Red and the result is 0, you get 1.5x.</li>
                                            </ul>
                                        </div>
                                         <div>
                                            <h3 className="font-semibold text-foreground mb-2">2. Betting on Numbers</h3>
                                            <p>If you bet on a specific number from 0 to 9 and it is the winning number, you get a 9x payout.</p>
                                        </div>
                                         <div>
                                            <h3 className="font-semibold text-foreground mb-2">3. Betting on Size</h3>
                                            <ul className="list-disc list-inside space-y-1">
                                                <li><span className="font-bold text-orange-500">Big:</span> If the winning number is 5, 6, 7, 8, or 9. Payout: 2x.</li>
                                                <li><span className="font-bold text-blue-500">Small:</span> If the winning number is 0, 1, 2, 3, or 4. Payout: 2x.</li>
                                            </ul>
                                        </div>
                                         <p className="font-semibold text-center text-foreground pt-2">Place your bets before the timer runs out. Good luck!</p>
                                    </div>
                                </DialogContent>
                            </Dialog>
                            <div className="font-semibold text-sm">WinGo {selectedGameMode}</div>
                            <div className="flex gap-1 mt-2">
                                {currentGameHistory.slice(0, 5).map((result, i) => (
                                    <div key={i} className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold ${getNumberColor(result.winningNumber) === 'Violet' ? 'bg-violet-400' : getNumberColor(result.winningNumber) === 'Red' ? 'bg-red-400' : 'bg-green-400' } text-white`}>
                                        {result.winningNumber}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="text-right">
                             <p className="text-sm">Time remaining</p>
                             <CountdownTimer 
                                key={timerKey}
                                initialSeconds={getRemainingSecondsForMode(selectedGameMode)}
                                onTick={handleTimerTick}
                                onEnd={handleTimerEnd}
                                isAwaitingResult={isAwaitingResult}
                            />
                             <p className="text-sm font-mono mt-1">{period}</p>
                        </div>
                    </CardContent>
                </Card>

                <div className={`grid grid-cols-3 gap-3 ${isBettingLocked ? 'opacity-50 pointer-events-none' : ''}`}>
                    <Button onClick={() => handleSelectBet('color', 'Green')} className={`h-12 text-lg font-bold bg-green-500 hover:bg-green-600 text-white shadow-lg ${isBetSelected('color', 'Green') ? 'ring-2 ring-offset-2 ring-yellow-400' : ''}`}>Green</Button>
                    <Button onClick={() => handleSelectBet('color', 'Violet')} className={`h-12 text-lg font-bold bg-violet-500 hover:bg-violet-600 text-white shadow-lg ${isBetSelected('color', 'Violet') ? 'ring-2 ring-offset-2 ring-yellow-400' : ''}`}>Violet</Button>
                    <Button onClick={() => handleSelectBet('color', 'Red')} className={`h-12 text-lg font-bold bg-red-500 hover:bg-red-600 text-white shadow-lg ${isBetSelected('color', 'Red') ? 'ring-2 ring-offset-2 ring-yellow-400' : ''}`}>Red</Button>
                </div>
                
                 <div className={`grid grid-cols-5 gap-3 ${isBettingLocked ? 'opacity-50 pointer-events-none' : ''}`}>
                    {[...Array(10).keys()].map(num => (
                        <NumberBall key={num} number={num} onClick={() => handleSelectBet('number', num)} isSelected={isBetSelected('number', num)} />
                    ))}
                </div>
                
                <div className={`grid grid-cols-2 gap-3 ${isBettingLocked ? 'opacity-50 pointer-events-none' : ''}`}>
                    <Button onClick={() => handleSelectBet('size', 'Big')} className={`h-12 text-lg font-bold bg-orange-500 hover:bg-orange-600 rounded-full shadow-lg text-white ${isBetSelected('size', 'Big') ? 'ring-2 ring-offset-2 ring-yellow-400' : ''}`}>Big</Button>
                    <Button onClick={() => handleSelectBet('size', 'Small')} className={`h-12 text-lg font-bold bg-blue-500 hover:bg-blue-600 rounded-full shadow-lg text-white ${isBetSelected('size', 'Small') ? 'ring-2 ring-offset-2 ring-yellow-400' : ''}`}>Small</Button>
                </div>
                
                <Card className={`bg-card/80 ${isBettingLocked ? 'opacity-50 pointer-events-none' : ''}`}>
                    <CardContent className="p-4 space-y-4">
                        <div className="grid grid-cols-3 gap-2">
                            {quickBetAmounts.map(amount => (
                                <Button
                                    key={amount}
                                    variant={betAmount === amount ? "destructive" : "outline"}
                                    className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20"
                                    onClick={() => setBetAmount(amount)}
                                >
                                    ₹{amount}
                                </Button>
                            ))}
                        </div>
                        <div>
                            <Label htmlFor="betAmount" className="text-muted-foreground">Bet Amount</Label>
                            <div className="flex items-center gap-2 mt-1">
                                <Input 
                                    id="betAmount" 
                                    type="number" 
                                    value={betAmount} 
                                    onChange={(e) => setBetAmount(e.target.value === '' ? '' : Number(e.target.value))} 
                                    className="h-12 text-lg"
                                />
                                {multipliers.slice(0,3).map(m => (
                                    <Button 
                                        key={m.value}
                                        variant="outline"
                                        className="bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20"
                                        onClick={() => setBetAmount(prev => (Number(prev) || 10) * m.value)}
                                    >
                                        {m.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        
                        <Button onClick={handlePlaceBet} className="w-full h-14 text-lg font-bold bg-destructive/80">
                            Place Bet (₹{Number(betAmount) || 0})
                        </Button>
                    </CardContent>
                </Card>

                 <Tabs defaultValue="history" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="history"><Trophy className="mr-2 h-4 w-4"/>Game History</TabsTrigger>
                        <TabsTrigger value="my-bets"><BarChart2 className="mr-2 h-4 w-4"/>My Bets</TabsTrigger>
                    </TabsList>
                    <TabsContent value="history">
                        <Card>
                            <CardContent className="p-2 space-y-2">
                                <div className="grid grid-cols-3 text-center text-sm font-semibold py-2 bg-secondary/50 rounded-t-md">
                                    <span>Period</span>
                                    <span>Number</span>
                                    <span>Result</span>
                                </div>
                                {paginatedGameHistory.map((result, index) => (
                                    <div key={`${result.period}-${index}`} className="grid grid-cols-3 text-center text-sm items-center py-2 border-b border-border/50">
                                        <span className="text-xs">{result.period}</span>
                                        <span className="flex justify-center items-center">
                                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-white font-bold text-xs ${getNumberColor(result.winningNumber) === 'Violet' ? 'bg-violet-500' : getNumberColor(result.winningNumber) === 'Red' ? 'bg-red-500' : 'bg-green-500'}`}>
                                                {result.winningNumber}
                                            </div>
                                        </span>
                                        <div className="flex justify-center items-center gap-1">
                                            {getNumberDisplayProperties(result.winningNumber).map(prop => {
                                                if (prop === 'Big' || prop === 'Small') {
                                                    return <span key={prop} className={`px-1.5 py-0.5 rounded-full text-xs text-white ${prop === 'Big' ? 'bg-orange-500' : 'bg-blue-500'}`}>{prop}</span>
                                                }
                                                return <div key={prop} className={`w-2.5 h-2.5 rounded-full ${prop === 'Red' ? 'bg-red-500' : prop === 'Green' ? 'bg-green-500' : 'bg-violet-500'}`}></div>
                                            })}
                                        </div>
                                    </div>
                                ))}
                                <div className="flex justify-between items-center pt-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setGameHistoryPage(p => p - 1)}
                                        disabled={gameHistoryPage === 0}
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        Previous
                                    </Button>
                                    <span className="text-sm text-muted-foreground">
                                        Page {gameHistoryPage + 1} of {totalGameHistoryPages}
                                    </span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setGameHistoryPage(p => p + 1)}
                                        disabled={gameHistoryPage >= totalGameHistoryPages - 1}
                                    >
                                        Next
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>
                    <TabsContent value="my-bets">
                        <Card>
                             <CardContent className="p-2 space-y-2">
                                 <div className="grid grid-cols-5 text-center text-xs font-semibold py-2 bg-secondary/50 rounded-t-md">
                                    <span>Period</span>
                                    <span>Select</span>
                                    <span>Amount</span>
                                    <span>Result</span>
                                    <span>Winnings</span>
                                </div>
                                {paginatedMyBets.length > 0 ? paginatedMyBets.map((bet, i) => (
                                     <div key={i} className="grid grid-cols-5 text-center text-xs items-center py-2 border-b border-border/50">
                                        <span className="text-xs">{bet.period}</span>
                                        <span className={`font-bold ${typeof bet.value === 'string' ? (bet.value === 'Green' ? 'text-green-500' : bet.value === 'Red' ? 'text-red-500' : 'text-violet-500') : 'text-foreground'}`}>{bet.value}</span>
                                        <span>₹{bet.amount.toFixed(2)}</span>
                                        <span className={`font-semibold ${bet.status === 'Win' ? 'text-green-500' : bet.status === 'Loss' ? 'text-red-500' : 'text-muted-foreground'}`}>
                                            {bet.status}
                                        </span>
                                        <span className={`font-semibold ${bet.winnings > 0 ? 'text-green-500' : 'text-muted-foreground'}`}>
                                            {bet.status !== 'Pending' ? `₹${bet.winnings.toFixed(2)}` : '-'}
                                        </span>
                                    </div>
                                )) : (
                                    <div className="text-center py-8 text-sm text-muted-foreground">
                                        You haven't placed any bets yet.
                                    </div>
                                )}
                                 {currentBetHistory.length > 0 && (
                                     <div className="flex justify-between items-center pt-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setMyBetsPage(p => p - 1)}
                                            disabled={myBetsPage === 0}
                                        >
                                            <ChevronLeft className="h-4 w-4 mr-1" />
                                            Previous
                                        </Button>
                                        <span className="text-sm text-muted-foreground">
                                            Page {myBetsPage + 1} of {totalMyBetsPages}
                                        </span>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setMyBetsPage(p => p + 1)}
                                            disabled={myBetsPage >= totalMyBetsPages - 1}
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4 ml-1" />
                                        </Button>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>

                 <div className="h-20"></div>
                
                 {resultPopup.show && (
                    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center animate-in fade-in-0">
                        <div className="bg-background/80 backdrop-blur-sm p-8 rounded-2xl flex flex-col items-center gap-4 animate-in zoom-in-95">
                            <span className="text-6xl">{resultPopup.emoji}</span>
                            <p className="text-3xl font-bold text-foreground">{resultPopup.message}</p>
                            {resultPopup.amount && (
                                <p className="text-xl font-bold text-green-500">
                                    + ₹{resultPopup.amount.toFixed(2)}
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {finalCountdown > 0 && (
                    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
                        <div className="flex flex-col items-center justify-center text-white">
                           <div className="relative w-40 h-40">
                               <svg className="w-full h-full" viewBox="0 0 100 100">
                                   <circle className="text-destructive/30" strokeWidth="8" stroke="currentColor" fill="transparent" r="45" cx="50" cy="50"/>
                                   <circle 
                                      className="text-destructive -rotate-90 origin-center"
                                      strokeWidth="8"
                                      strokeDasharray={`${2 * Math.PI * 45}`}
                                      strokeDashoffset={`${2 * Math.PI * 45 * (1 - (finalCountdown / 6))}`}
                                      strokeLinecap="round"
                                      stroke="currentColor" 
                                      fill="transparent" r="45" cx="50" cy="50"
                                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                                   />
                               </svg>
                               <span className="absolute inset-0 flex items-center justify-center text-6xl font-bold">{finalCountdown}</span>
                           </div>
                           <p className="mt-4 text-xl font-semibold tracking-wider">Betting Locked</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}


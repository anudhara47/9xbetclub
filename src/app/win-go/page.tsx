
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, Wallet, RefreshCw, Volume2, HelpCircle, History, Headset, Clock } from 'lucide-react';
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

type BetType = 'color' | 'number' | 'size';
type BetValue = 'Green' | 'Red' | 'Violet' | number | 'Big' | 'Small';

interface Bet {
    type: BetType;
    value: BetValue;
    amount: number;
}

export default function WinGoPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [balance, setBalance] = useState(268.06);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [selectedGameMode, setSelectedGameMode] = useState('30s');
    const [previousResults, setPreviousResults] = useState([6, 9, 8, 4, 4]);
    const [isBetModalOpen, setIsBetModalOpen] = useState(false);
    const [currentBet, setCurrentBet] = useState<{type: BetType | null, value: BetValue | null}>({ type: null, value: null });
    const [betAmount, setBetAmount] = useState(10);
    const [placedBets, setPlacedBets] = useState<Bet[]>([]);
    const [isAwaitingResult, setIsAwaitingResult] = useState(false);
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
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

        return () => clearInterval(timer);
    }, []);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            const newBalance = Math.random() * 100 + 200;
            setBalance(newBalance);
            setIsRefreshing(false);
        }, 1500);
    };
    
    const openBetModal = (type: BetType, value: BetValue) => {
        if (isAwaitingResult) {
            toast({ variant: 'destructive', title: "Betting is locked", description: "Please wait for the current round to end."});
            return;
        }
        setCurrentBet({ type, value });
        setIsBetModalOpen(true);
    }
    
    const handlePlaceBet = () => {
        if (!currentBet.type || currentBet.value === null) return;

        if (balance < betAmount) {
            toast({ variant: "destructive", title: "Insufficient Balance", description: "You do not have enough funds to place this bet." });
            return;
        }

        const newBet: Bet = { type: currentBet.type, value: currentBet.value, amount: betAmount };
        setPlacedBets(prev => [...prev, newBet]);
        setBalance(prev => prev - betAmount);
        
        toast({
          title: "Bet Placed Successfully",
          description: `You bet ₹${betAmount} on ${currentBet.value}.`,
        });

        setIsBetModalOpen(false);
        setBetAmount(10);
    };

    const handleTimerEnd = () => {
        setIsAwaitingResult(true);
        const winningNumber = Math.floor(Math.random() * 10);
        
        setTimeout(() => {
            setPreviousResults(prev => [winningNumber, ...prev.slice(0, 4)]);

            let winnings = 0;
            let totalBetAmount = 0;

            placedBets.forEach(bet => {
                totalBetAmount += bet.amount;
                const isWin = checkWin(bet, winningNumber);
                if (isWin) {
                    const multiplier = getMultiplier(bet);
                    winnings += bet.amount * multiplier;
                }
            });

            if (winnings > 0) {
                setBalance(prev => prev + winnings);
                toast({
                    title: "Congratulations!",
                    description: `You won ₹${winnings.toFixed(2)}!`,
                });
            } else if (placedBets.length > 0) {
                 toast({
                    variant: "destructive",
                    title: "Better Luck Next Time!",
                    description: "You didn't win this round.",
                });
            }
            
            setPlacedBets([]);
            setIsAwaitingResult(false);

        }, 3000); // 3 second delay to show result
    };
    
    const checkWin = (bet: Bet, winningNumber: number): boolean => {
        const winningColor = getNumberColor(winningNumber);
        const winningSize = winningNumber >= 5 ? 'Big' : 'Small';

        switch (bet.type) {
            case 'number':
                return bet.value === winningNumber;
            case 'color':
                if (bet.value === 'Violet') return [0, 5].includes(winningNumber);
                return bet.value === winningColor;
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
        if ([0, 5].includes(num)) return num === 0 ? 'Red' : 'Green'; // Special Violet cases
        if ([2, 4, 6, 8].includes(num)) return 'Red';
        if ([1, 3, 7, 9].includes(num)) return 'Green';
        return '';
    };

    const getModalTitle = () => {
        if (!currentBet.type) return "Place Bet";
        switch (currentBet.type) {
            case 'color': return `Bet on ${currentBet.value}`;
            case 'number': return `Bet on Number ${currentBet.value}`;
            case 'size': return `Bet on ${currentBet.value}`;
            default: return "Place Bet";
        }
    }
    
    const getTimerDuration = () => {
        switch(selectedGameMode) {
            case '1m': return 60;
            case '3m': return 180;
            case '5m': return 300;
            case '30s':
            default:
                return 30;
        }
    };
    
    const timerKey = `${selectedGameMode}-${previousResults.join('-')}`;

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

            <div className="flex flex-col items-center py-4">
                <span className="text-sm text-yellow-500">Wallet balance</span>
                <div className="text-2xl font-bold text-yellow-500 mt-1 flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    <span>₹{balance.toFixed(2)}</span>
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
                                initialSeconds={getTimerDuration()} 
                                onEnd={handleTimerEnd} 
                            />
                             <p className="text-sm font-mono mt-1">20250824100052126</p>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-3 gap-3">
                    <Button onClick={() => openBetModal('color', 'Green')} className="h-12 text-lg font-bold bg-green-500 hover:bg-green-600 text-white shadow-lg">Green</Button>
                    <Button onClick={() => openBetModal('color', 'Violet')} className="h-12 text-lg font-bold bg-violet-500 hover:bg-violet-600 text-white shadow-lg">Violet</Button>
                    <Button onClick={() => openBetModal('color', 'Red')} className="h-12 text-lg font-bold bg-red-500 hover:bg-red-600 text-white shadow-lg">Red</Button>
                </div>
                
                 <div className="grid grid-cols-5 gap-3">
                    {[...Array(10).keys()].map(num => (
                        <NumberBall key={num} number={num} onClick={() => openBetModal('number', num)} />
                    ))}
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                    <Button onClick={() => openBetModal('size', 'Big')} className="h-12 text-lg font-bold bg-orange-500 hover:bg-orange-600 rounded-full shadow-lg text-white">Big</Button>
                    <Button onClick={() => openBetModal('size', 'Small')} className="h-12 text-lg font-bold bg-blue-500 hover:bg-blue-600 rounded-full shadow-lg text-white">Small</Button>
                </div>
                
                <Button onClick={() => setIsBetModalOpen(true)} className="w-full h-14 text-lg font-bold bg-destructive/80">Place Bet</Button>

                <Dialog open={isBetModalOpen} onOpenChange={setIsBetModalOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{getModalTitle()}</DialogTitle>
                        </DialogHeader>
                        <div className="py-4 space-y-4">
                            <Label htmlFor="betAmount">Bet Amount</Label>
                            <Input id="betAmount" type="number" value={betAmount} onChange={(e) => setBetAmount(Number(e.target.value))} />
                            <div className="grid grid-cols-6 gap-2">
                                {multipliers.map(m => (
                                    <Button 
                                        key={m.value}
                                        variant="outline"
                                        onClick={() => setBetAmount(prev => prev * m.value)}
                                    >
                                        {m.label}
                                    </Button>
                                ))}
                            </div>
                        </div>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button type="button" variant="secondary">Cancel</Button>
                            </DialogClose>
                            <Button onClick={handlePlaceBet}>Place Bet</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                 <div className="h-20"></div>
            </main>
        </div>
    );
}

    
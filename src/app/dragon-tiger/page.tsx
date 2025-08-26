
"use client";

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, HelpCircle, Wallet, RefreshCw, History, Users, BarChart, X } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';
import { cn } from '@/lib/utils';

type BetType = 'Dragon' | 'Tiger' | 'Tie';
type GameState = 'betting' | 'dealing' | 'finished';

const cardRanks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const cardSuits = ['♠', '♥', '♦', '♣'];
const cardValues: {[key: string]: number} = {'A': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9, '10': 10, 'J': 11, 'Q': 12, 'K': 13};

const BettingChip = ({ amount, onBet }: { amount: number; onBet: (amount: number) => void }) => {
    const displayAmount = amount >= 1000 ? `${amount/1000}K` : amount;
    const colorClasses = {
        10: 'bg-yellow-500 border-yellow-300 text-black',
        50: 'bg-purple-600 border-purple-400 text-white',
        100: 'bg-zinc-800 border-zinc-600 text-white',
        500: 'bg-blue-600 border-blue-400 text-white',
        1000: 'bg-orange-500 border-orange-300 text-black',
        5000: 'bg-red-600 border-red-400 text-white',
        10000: 'bg-sky-500 border-sky-300 text-black',
    }[amount] || 'bg-gray-500 border-gray-300 text-black';

    return (
        <Button 
            onClick={() => onBet(amount)}
            className={cn('relative w-14 h-14 rounded-full font-bold text-sm p-0 border-4 shadow-lg', colorClasses)}
        >
             <div className="absolute inset-0.5 rounded-full border-2 border-white/50"></div>
            {displayAmount}
        </Button>
    )
};

const GameCard = ({ rank, suit, isRevealed, isWinner, isTie }: { rank: string | null; suit: string | null; isRevealed: boolean, isWinner: boolean, isTie: boolean }) => (
    <div className={cn(
        "relative w-24 h-36 rounded-lg transition-transform duration-500",
        isRevealed ? '[transform:rotateY(180deg)]' : '',
        'transform-style-3d'
    )}>
        {/* Back of Card */}
        <div className="absolute w-full h-full backface-hidden rounded-lg bg-red-700 border-2 border-red-900 flex items-center justify-center">
             <div className="w-20 h-32 rounded-md bg-red-800 border-2 border-red-500 pattern-dots pattern-red-500 pattern-bg-red-800 pattern-size-1 pattern-opacity-30"></div>
        </div>
        {/* Front of Card */}
        <div className={cn(
            "absolute w-full h-full backface-hidden [transform:rotateY(180deg)] rounded-lg bg-white border-2 flex flex-col justify-between items-center p-2",
            isWinner && 'border-yellow-400 shadow-lg shadow-yellow-400/50',
            isTie && 'border-green-400 shadow-lg shadow-green-400/50',
            !isWinner && !isTie && 'border-gray-300'
        )}>
           {rank && suit && (
                <>
                     <div className={`self-start text-xl font-bold ${['♥', '♦'].includes(suit) ? 'text-red-600' : 'text-black'}`}>
                        <span>{rank}</span>
                        <span>{suit}</span>
                    </div>
                    <div className={`text-4xl ${['♥', '♦'].includes(suit) ? 'text-red-600' : 'text-black'}`}>
                        {suit}
                    </div>
                    <div className={`self-end text-xl font-bold transform rotate-180 ${['♥', '♦'].includes(suit) ? 'text-red-600' : 'text-black'}`}>
                        <span>{rank}</span>
                        <span>{suit}</span>
                    </div>
                </>
           )}
        </div>
    </div>
);

export default function DragonTigerPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance, isLoaded } = useBalance();
    
    const [gameState, setGameState] = useState<GameState>('betting');
    const [history, setHistory] = useState<('D' | 'T' | 'Tie')[]>([]);
    const [roundId, setRoundId] = useState('');
    const [timer, setTimer] = useState(20);
    const [bets, setBets] = useState<{ [key in BetType]: number }>({ Dragon: 0, Tiger: 0, Tie: 0 });
    const [dragonCard, setDragonCard] = useState<{rank: string, suit: string} | null>(null);
    const [tigerCard, setTigerCard] = useState<{rank: string, suit: string} | null>(null);
    const [winner, setWinner] = useState<BetType | null>(null);

    const generateRoundId = () => `R-${Date.now()}`;
    
    const startNewRound = useCallback(() => {
        setGameState('betting');
        setBets({ Dragon: 0, Tiger: 0, Tie: 0 });
        setDragonCard(null);
        setTigerCard(null);
        setWinner(null);
        setTimer(20);
        setRoundId(generateRoundId());
    }, []);

    useEffect(() => {
        // Initialize history
        const initialHistory: ('D' | 'T' | 'Tie')[] = [];
        for (let i = 0; i < 15; i++) {
            const rand = Math.random();
            if (rand < 0.47) initialHistory.push('D');
            else if (rand < 0.94) initialHistory.push('T');
            else initialHistory.push('Tie');
        }
        setHistory(initialHistory);
        startNewRound();
    }, [startNewRound]);

    useEffect(() => {
        if (timer > 0) {
            const countdown = setInterval(() => setTimer(t => t - 1), 1000);
            return () => clearInterval(countdown);
        } else if (gameState === 'betting') {
            setGameState('dealing');
            
            // Deal cards
            const dRank = cardRanks[Math.floor(Math.random() * 13)];
            const dSuit = cardSuits[Math.floor(Math.random() * 4)];
            let tRank, tSuit;
            do {
                tRank = cardRanks[Math.floor(Math.random() * 13)];
                tSuit = cardSuits[Math.floor(Math.random() * 4)];
            } while (tRank === dRank && tSuit === dSuit); // Ensure cards are not identical
            
            setTimeout(() => setDragonCard({ rank: dRank, suit: dSuit }), 500);
            setTimeout(() => setTigerCard({ rank: tRank, suit: tSuit }), 1500);

            // Determine winner
            setTimeout(() => {
                const dValue = cardValues[dRank];
                const tValue = cardValues[tRank];
                let roundWinner: BetType;
                
                if (dValue > tValue) roundWinner = 'Dragon';
                else if (tValue > dValue) roundWinner = 'Tiger';
                else roundWinner = 'Tie';

                setWinner(roundWinner);
                setHistory(prev => [roundWinner === 'Dragon' ? 'D' : roundWinner === 'Tiger' ? 'T' : 'Tie', ...prev.slice(0, 14)]);
                
                // Calculate winnings
                let winnings = 0;
                if (bets.Dragon > 0 && roundWinner === 'Dragon') winnings += bets.Dragon * 2;
                if (bets.Tiger > 0 && roundWinner === 'Tiger') winnings += bets.Tiger * 2;
                if (bets.Tie > 0 && roundWinner === 'Tie') winnings += bets.Tie * 9; // 8:1 payout + stake back
                
                if (winnings > 0) {
                    updateBalance(prev => prev + winnings);
                    toast({ title: "You Won!", description: `You won ₹${(winnings - (bets.Dragon + bets.Tiger + bets.Tie)).toFixed(2)}` });
                } else if (bets.Dragon > 0 || bets.Tiger > 0 || bets.Tie > 0) {
                    toast({ variant: 'destructive', title: "You Lost" });
                }

                setGameState('finished');
            }, 2500);
        } else if (gameState === 'finished') {
            const timeout = setTimeout(startNewRound, 3000);
            return () => clearTimeout(timeout);
        }
    }, [timer, gameState, startNewRound, toast, updateBalance, bets]);

    const handleBet = (type: BetType, amount: number) => {
        if (gameState !== 'betting') {
            toast({ variant: 'destructive', title: "Betting is closed for this round." });
            return;
        }
        if ((balance ?? 0) < amount) {
            toast({ variant: 'destructive', title: "Insufficient balance." });
            return;
        }
        updateBalance(prev => prev - amount);
        setBets(prev => ({ ...prev, [type]: prev[type] + amount }));
    };

    const totalBet = useMemo(() => Object.values(bets).reduce((acc, val) => acc + val, 0), [bets]);

    return (
        <div className="bg-gradient-to-b from-gray-800 via-purple-900 to-gray-800 text-white min-h-screen flex flex-col font-sans">
            <header className="bg-black/30 p-2 flex items-center justify-between sticky top-0 z-20 shadow-md backdrop-blur-sm">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <div className="flex flex-col items-center">
                    <h1 className="text-lg font-bold">DRAGON TIGER</h1>
                    <div className="flex items-center gap-1 bg-black/50 px-2 py-0.5 rounded-full border border-yellow-400/50 text-sm">
                        <Wallet className="h-4 w-4 text-yellow-400" />
                        <span>₹{(balance ?? 0).toFixed(2)}</span>
                    </div>
                </div>
                 <Button variant="ghost" size="icon" className="text-white">
                    <HelpCircle className="h-6 w-6" />
                </Button>
            </header>

            <main className="flex-grow p-2 space-y-2">
                <Card className="bg-black/20 border-purple-500/50">
                    <CardContent className="p-2 space-y-2">
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span>Round ID: {roundId}</span>
                            <span>Service Fee: 3%</span>
                        </div>
                        <div className="flex items-center gap-1 overflow-x-auto pb-2">
                            {history.map((h, i) => (
                                <div key={i} className={cn(
                                    "w-6 h-6 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0",
                                    h === 'D' ? 'bg-blue-500 text-white' : h === 'T' ? 'bg-red-500 text-white' : 'bg-green-500 text-white'
                                )}>{h[0]}</div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

                <div className="relative flex items-center justify-around h-48">
                    <div className="flex flex-col items-center">
                         <GameCard 
                            rank={dragonCard?.rank ?? null} 
                            suit={dragonCard?.suit ?? null}
                            isRevealed={!!dragonCard}
                            isWinner={winner === 'Dragon'}
                            isTie={winner === 'Tie'}
                         />
                         <span className="mt-2 font-bold text-blue-400">DRAGON</span>
                    </div>
                    <div className="text-4xl font-black text-yellow-300 animate-pulse">VS</div>
                    <div className="flex flex-col items-center">
                         <GameCard 
                             rank={tigerCard?.rank ?? null} 
                             suit={tigerCard?.suit ?? null}
                             isRevealed={!!tigerCard}
                             isWinner={winner === 'Tiger'}
                             isTie={winner === 'Tie'}
                          />
                        <span className="mt-2 font-bold text-red-400">TIGER</span>
                    </div>
                    
                    {gameState === 'betting' && (
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-20 h-20 rounded-full bg-black/50 border-4 border-purple-500">
                            <span className="text-3xl font-bold animate-ping">{timer}</span>
                            <span className="absolute text-3xl font-bold">{timer}</span>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-3 gap-2">
                    <BettingArea type="Dragon" multiplier={1.95} onBet={(amount) => handleBet('Dragon', amount)} placedBet={bets.Dragon} toast={toast} />
                    <BettingArea type="Tie" multiplier={8.00} onBet={(amount) => handleBet('Tie', amount)} placedBet={bets.Tie} toast={toast} />
                    <BettingArea type="Tiger" multiplier={1.95} onBet={(amount) => handleBet('Tiger', amount)} placedBet={bets.Tiger} toast={toast} />
                </div>
            </main>
            
            <footer className="sticky bottom-0 bg-black/50 backdrop-blur-sm border-t-2 border-purple-500/50 p-2 space-y-2">
                <div className="flex justify-around">
                   {[10, 50, 100, 500, 1000, 5000, 10000].map(val => (
                       <BettingChip key={val} amount={val} onBet={(amount) => {
                           // This is a simplified logic. A real implementation would have a selected bet type.
                           // For now, let's just toast.
                           toast({title: "Select a side", description: "Please tap on Dragon, Tiger or Tie to place your bet."})
                       }}/>
                   ))}
                </div>
                <div className="grid grid-cols-4 gap-2 text-sm">
                    <div className="col-span-1 bg-zinc-700 rounded-md flex flex-col items-center justify-center py-1">
                        <span className="font-bold">BET</span>
                        <span>{totalBet.toFixed(2)}</span>
                    </div>
                    <Button variant="secondary" className="bg-zinc-700" onClick={() => setBets({Dragon:0, Tiger:0, Tie:0})} >
                        <X className="w-4 h-4 mr-1"/>CLEAR
                    </Button>
                    <Button variant="secondary" className="bg-zinc-700">
                        <ChevronLeft className="w-4 h-4 mr-1"/>BACK
                    </Button>
                     <Button variant="secondary" className="bg-zinc-700">
                        <RefreshCw className="w-4 h-4 mr-1"/>RE-BET
                    </Button>
                </div>
                 <div className="grid grid-cols-3 gap-2 text-sm font-semibold">
                    <Button variant="ghost" className="text-purple-300">All Bets</Button>
                    <Button variant="ghost" className="text-purple-300">Best Bets</Button>
                    <Button variant="ghost" className="text-purple-300">Stats</Button>
                 </div>
            </footer>
        </div>
    );
}

const BettingArea = ({ type, multiplier, onBet, placedBet, toast }: { type: BetType, multiplier: number, onBet: (amount: number) => void, placedBet: number, toast: (options: { title: string, description: string }) => void }) => {
    const colors = {
        Dragon: 'bg-blue-600/50 border-blue-500 hover:bg-blue-600/70',
        Tiger: 'bg-red-600/50 border-red-500 hover:bg-red-600/70',
        Tie: 'bg-green-600/50 border-green-500 hover:bg-green-600/70',
    }
    
    return (
         <button 
            className={cn("p-2 rounded-lg border-2 text-center space-y-1 transition-all", colors[type], placedBet > 0 && 'ring-2 ring-yellow-400')}
            onClick={() => toast({title: "Select a chip", description: "Please select a chip amount from the bottom to place a bet."})}
         >
            <p className="font-bold text-lg">{type}</p>
            <p className="text-sm font-semibold">{multiplier.toFixed(2)}</p>
            <p className="text-xs text-yellow-300 font-bold">₹{placedBet.toFixed(2)}</p>
        </button>
    )
}

    

    
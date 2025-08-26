
"use client";

import { useState, useEffect, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, HelpCircle, Minus, Plus, Coins, Star, Bomb, Wallet } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

const GRID_SIZE = 25; // 5x5 grid

type GameState = 'betting' | 'playing' | 'lost' | 'won';
type Tile = {
    isMine: boolean;
    isRevealed: boolean;
};

const generateMultipliers = (minesCount: number) => {
    let multipliers = [];
    let currentMultiplier = 1;
    for (let i = 0; i < GRID_SIZE - minesCount; i++) {
        const safeTiles = GRID_SIZE - minesCount - i;
        const totalTiles = GRID_SIZE - i;
        const winProbability = safeTiles / totalTiles;
        currentMultiplier *= (1 / winProbability) * 0.98; // 0.98 is house edge
        multipliers.push(parseFloat(currentMultiplier.toFixed(2)));
    }
    return multipliers;
};

const TileComponent = ({ tile, onReveal, gameState }: { tile: Tile, onReveal: () => void, gameState: GameState }) => {
    const isRevealed = tile.isRevealed;
    const isMine = tile.isMine;

    return (
        <button
            onClick={onReveal}
            disabled={isRevealed || gameState === 'betting' || gameState === 'lost'}
            className={cn(
                "relative w-full aspect-square rounded-md transition-all duration-300 transform-gpu",
                "bg-blue-800/50 border border-blue-600/50 shadow-inner-lg",
                isRevealed ? "bg-blue-900/50 scale-95" : "hover:bg-blue-700/50 hover:scale-105",
                (gameState === 'lost' || gameState === 'won') && isMine && "bg-red-500/50",
                (gameState === 'lost' || gameState === 'won') && !isMine && "bg-green-500/30"
            )}
        >
            <div className="absolute inset-0 flex items-center justify-center">
                {isRevealed && !isMine && <Star className="w-8 h-8 text-yellow-400 animate-in fade-in zoom-in-50" />}
                {isRevealed && isMine && <Bomb className="w-8 h-8 text-white animate-in fade-in zoom-in-50" />}
            </div>
             <div className="absolute inset-0 bg-black/20 rounded-md"></div>
        </button>
    );
};

export default function MinesPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance } = useBalance();

    const [gameState, setGameState] = useState<GameState>('betting');
    const [betAmount, setBetAmount] = useState(10);
    const [minesCount, setMinesCount] = useState(3);
    const [grid, setGrid] = useState<Tile[]>([]);
    const [revealedCount, setRevealedCount] = useState(0);

    const multipliers = useMemo(() => generateMultipliers(minesCount), [minesCount]);
    const currentMultiplier = revealedCount > 0 ? multipliers[revealedCount - 1] : 0;
    const nextMultiplier = revealedCount < multipliers.length ? multipliers[revealedCount] : null;
    const potentialWinnings = betAmount * currentMultiplier;

    const createGrid = useCallback((mines: number) => {
        let newGrid: Tile[] = Array(GRID_SIZE).fill(null).map(() => ({ isMine: false, isRevealed: false }));
        let minesPlaced = 0;
        while (minesPlaced < mines) {
            const index = Math.floor(Math.random() * GRID_SIZE);
            if (!newGrid[index].isMine) {
                newGrid[index].isMine = true;
                minesPlaced++;
            }
        }
        setGrid(newGrid);
    }, []);
    
    useEffect(() => {
        if (gameState === 'betting') {
            createGrid(minesCount);
        }
    }, [minesCount, gameState, createGrid]);

    const startGame = () => {
        if ((balance ?? 0) < betAmount) {
            toast({ variant: 'destructive', title: 'Insufficient balance' });
            return;
        }
        updateBalance(prev => prev - betAmount);
        createGrid(minesCount);
        setRevealedCount(0);
        setGameState('playing');
    };

    const handleTileReveal = (index: number) => {
        if (gameState !== 'playing' || grid[index].isRevealed) return;

        const newGrid = [...grid];
        newGrid[index].isRevealed = true;
        setGrid(newGrid);

        if (newGrid[index].isMine) {
            setGameState('lost');
            toast({ variant: 'destructive', title: 'Boom! You hit a mine.', duration: 3000 });
            // Reveal all mines
            setTimeout(() => {
                setGrid(g => g.map(tile => ({ ...tile, isRevealed: true })));
            }, 500);
        } else {
            const newRevealedCount = revealedCount + 1;
            setRevealedCount(newRevealedCount);
            if (newRevealedCount === GRID_SIZE - minesCount) {
                // All non-mine tiles revealed
                setGameState('won');
                cashOut();
            }
        }
    };
    
    const cashOut = () => {
        if (gameState !== 'playing' || revealedCount === 0) return;
        updateBalance(prev => prev + potentialWinnings);
        toast({ title: `Cashed out! You won ₹${potentialWinnings.toFixed(2)}` });
        setGrid(g => g.map(tile => ({ ...tile, isRevealed: true })));
        setGameState('betting');
    };

    const resetGame = () => {
        setGameState('betting');
        setRevealedCount(0);
    };

    const adjustBet = (operation: 'half' | 'double') => {
        setBetAmount(prev => {
            if (operation === 'half') return Math.max(1, Math.floor(prev / 2));
            if (operation === 'double') return prev * 2;
            return prev;
        });
    };

    return (
        <div className="bg-blue-900 text-white min-h-screen flex flex-col font-body">
            <header className="bg-blue-950/50 p-4 flex items-center justify-between sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-xl font-bold">MINES</h1>
                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 bg-black/30 px-3 py-1 rounded-full">
                        <Wallet className="h-5 w-5 text-yellow-400"/>
                        <span className="font-bold text-sm">₹{(balance ?? 0).toFixed(2)}</span>
                    </div>
                </div>
            </header>

            <main className="flex-grow flex flex-col items-center justify-center p-4">
                <Card className="w-full max-w-md bg-blue-800/30 border-blue-700 shadow-lg mb-4">
                    <CardContent className="p-3 flex justify-between items-center text-sm">
                        <span>Game ID: RMV...{Date.now() % 10000}</span>
                         {gameState === 'playing' && (
                             <div className="text-yellow-400 font-bold">
                                Next: {nextMultiplier ? `${nextMultiplier}x` : 'Max Win!'}
                            </div>
                        )}
                    </CardContent>
                </Card>
                <div className="w-full max-w-md grid grid-cols-5 gap-2">
                    {grid.map((tile, index) => (
                        <TileComponent key={index} tile={tile} onReveal={() => handleTileReveal(index)} gameState={gameState}/>
                    ))}
                </div>
            </main>
            
            <div className="sticky bottom-0 p-4 bg-blue-950/80 backdrop-blur-sm border-t-2 border-blue-800">
                <div className="w-full max-w-md mx-auto space-y-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Label>Random</Label>
                            <Switch disabled={gameState === 'playing'}/>
                        </div>
                         <div className="flex items-center gap-2">
                            <Label>Auto Game</Label>
                            <Switch disabled={gameState === 'playing'}/>
                        </div>
                        <div className="w-32">
                             <Select value={String(minesCount)} onValueChange={(v) => setMinesCount(Number(v))} disabled={gameState === 'playing'}>
                                <SelectTrigger className="bg-blue-900 border-blue-700">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {[...Array(10).keys()].map(i => (
                                        <SelectItem key={i + 1} value={String(i + 1)}>Mines: {i + 1}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Label className="text-lg">Bet</Label>
                        <div className="flex-grow flex items-center bg-blue-900 rounded-full border border-blue-700 p-1">
                            <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setBetAmount(p => Math.max(1, p - 1))} disabled={gameState === 'playing'}><Minus/></Button>
                            <Input 
                                type="number" 
                                value={betAmount} 
                                onChange={e => setBetAmount(Number(e.target.value))}
                                className="flex-grow text-center text-lg h-10 bg-transparent border-none focus-visible:ring-0"
                                disabled={gameState === 'playing'}
                            />
                            <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setBetAmount(p => p + 1)} disabled={gameState === 'playing'}><Plus/></Button>
                        </div>
                        <Button variant="secondary" className="bg-blue-800/80" onClick={() => adjustBet('half')} disabled={gameState === 'playing'}>1/2</Button>
                        <Button variant="secondary" className="bg-blue-800/80" onClick={() => adjustBet('double')} disabled={gameState === 'playing'}>2x</Button>
                    </div>

                    {gameState === 'betting' && (
                        <Button className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg rounded-xl" onClick={startGame}>
                            Bet
                        </Button>
                    )}
                     {gameState === 'lost' && (
                        <Button className="w-full h-14 text-lg font-bold bg-green-600 hover:bg-green-700 text-white shadow-lg rounded-xl" onClick={resetGame}>
                            Bet Again
                        </Button>
                    )}
                    {gameState === 'playing' && (
                        <Button className="w-full h-14 text-lg font-bold bg-yellow-500 hover:bg-yellow-600 text-black shadow-lg rounded-xl" onClick={cashOut}>
                            Cashout (₹{potentialWinnings.toFixed(2)})
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}

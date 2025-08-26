
"use client";

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, HelpCircle, Minus, Plus, Coins, Star } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

type GameState = 'betting' | 'playing' | 'lost';
type Difficulty = 'Easy' | 'Medium' | 'Hard';

const difficultySettings = {
    'Easy': { cars: 1, lanes: 5 },
    'Medium': { cars: 2, lanes: 5 },
    'Hard': { cars: 3, lanes: 5 },
};

const multipliers = [1.21, 1.52, 1.9, 2.37, 2.96, 3.7, 4.63, 5.79, 7.24, 9.05];

const ChickenIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-10 h-10 text-yellow-300">
        <path d="M18.5,6.05V4.78a.75.75,0,0,0-1.5,0V5.4a3,3,0,0,0-5.45,1.25,3.49,3.49,0,0,1-3.2,2.37A3.5,3.5,0,0,1,5,5.5a.75.75,0,0,0-1.5,0,5,5,0,0,0,8.15,3.89,4.5,4.5,0,0,1,8.35.61.75.75,0,1,0,1.5,0,6,6,0,0,0-6-6Zm-8.41,6.5A5.43,5.43,0,0,0,12,13.88a1.7,1.7,0,0,1,1.08.43,1.76,1.76,0,0,1,.42,1.09.75.75,0,0,0,.75.75.76.76,0,0,0,.75-.75,3.26,3.26,0,0,0-6.35-1.5H8.09A5.49,5.49,0,0,0,2.5,18.5,5.5,5.5,0,0,0,8,24a5.5,5.5,0,0,0,5.5-5.5.75.75,0,0,0-1.5,0,4,4,0,0,1-8,0,4,4,0,0,1,4-4h2.12a5.43,5.43,0,0,0,1.93-1.33A.75.75,0,0,0,10.09,12.55Z"/>
    </svg>
);
const CarIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-12 h-12 text-gray-700 dark:text-gray-300 transform -rotate-90">
      <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11C5.84 5 5.28 5.42 5.08 6.01L3 12v8a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h12v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5S18.33 16 17.5 16zM5 11l1.5-4.5h11L19 11H5z"/>
    </svg>
);


export default function ChickenRoadPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance } = useBalance();

    const [gameState, setGameState] = useState<GameState>('betting');
    const [betAmount, setBetAmount] = useState(10);
    const [difficulty, setDifficulty] = useState<Difficulty>('Easy');
    const [lanes, setLanes] = useState<number[][]>([]);
    const [currentLane, setCurrentLane] = useState(0);
    const [selectedPath, setSelectedPath] = useState<number[]>([]);

    const generateLanes = useCallback(() => {
        const { cars, lanes: numLanes } = difficultySettings[difficulty];
        const newLanes = Array.from({ length: 10 }, () => {
            const lane = Array(numLanes).fill(0); // 0 for safe, 1 for car
            let carsPlaced = 0;
            while (carsPlaced < cars) {
                const pos = Math.floor(Math.random() * numLanes);
                if (lane[pos] === 0) {
                    lane[pos] = 1;
                    carsPlaced++;
                }
            }
            return lane;
        });
        setLanes(newLanes);
    }, [difficulty]);

    const startGame = () => {
        if ((balance ?? 0) < betAmount) {
            toast({ variant: 'destructive', title: 'Insufficient balance' });
            return;
        }
        updateBalance(prev => prev - betAmount);
        generateLanes();
        setCurrentLane(0);
        setSelectedPath([]);
        setGameState('playing');
    };

    const handleSelectSpot = (laneIndex: number, spotIndex: number) => {
        if (gameState !== 'playing' || laneIndex !== currentLane) return;

        if (lanes[laneIndex][spotIndex] === 1) {
            setGameState('lost');
            toast({ variant: 'destructive', title: 'You got hit! Game Over.', duration: 2000 });
            setTimeout(() => {
                setGameState('betting');
            }, 2000);
        } else {
            setSelectedPath(prev => [...prev, spotIndex]);
            setCurrentLane(prev => prev + 1);
        }
    };
    
    const cashOut = () => {
        if (gameState !== 'playing' || currentLane === 0) return;
        const multiplier = multipliers[currentLane - 1];
        const winnings = betAmount * multiplier;
        updateBalance(prev => prev + winnings);
        toast({ title: `Cashed out! You won ₹${winnings.toFixed(2)}` });
        setGameState('betting');
    }

    const adjustBet = (operation: 'add' | 'subtract' | 'half' | 'double') => {
        setBetAmount(prev => {
            if (operation === 'add') return prev + 10;
            if (operation === 'subtract') return Math.max(10, prev - 10);
            if (operation === 'half') return Math.max(10, Math.floor(prev / 2));
            if (operation === 'double') return prev * 2;
            return prev;
        });
    };
    
    const currentMultiplier = currentLane > 0 ? multipliers[currentLane - 1] : 1;
    const potentialWinnings = betAmount * currentMultiplier;


    return (
        <div className="bg-gray-800 text-white min-h-screen flex flex-col font-body">
            <header className="bg-black/50 p-4 flex items-center justify-between sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-xl font-bold">CHICKEN 2 ROAD</h1>
                <div className="flex items-center gap-2">
                    <span className="text-yellow-400 font-bold">₹{(balance ?? 0).toFixed(2)}</span>
                    <Button variant="ghost" size="icon" className="text-white">
                        <HelpCircle className="h-6 w-6" />
                    </Button>
                </div>
            </header>

            <main className="flex-grow flex flex-col items-center justify-center p-4">
                 <Card className="w-full max-w-md bg-gray-900/80 backdrop-blur-sm border-yellow-400 border-2 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-center text-yellow-400">Multiplier Progression</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 gap-x-8 gap-y-2 text-center">
                        {multipliers.map((multiplier, index) => (
                             <div key={index} className="flex items-center justify-between p-2 bg-gray-800/50 rounded-lg">
                                <span className="font-semibold text-gray-400">Level {index + 1}</span>
                                <span className="font-bold text-lg text-white">{multiplier}x</span>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </main>
            
            <div className="sticky bottom-0 p-4 bg-gray-900/80 backdrop-blur-sm border-t-2 border-yellow-400">
                <div className="space-y-4">
                    <div className="flex items-center gap-2">
                        <Button size="icon" variant="secondary" onClick={() => adjustBet('subtract')} disabled={gameState === 'playing'}><Minus/></Button>
                        <Input 
                            type="number" 
                            value={betAmount} 
                            onChange={e => setBetAmount(Number(e.target.value))}
                            className="flex-grow text-center text-lg h-12 bg-gray-800 border-gray-700"
                            disabled={gameState === 'playing'}
                        />
                        <Button size="icon" variant="secondary" onClick={() => adjustBet('add')} disabled={gameState === 'playing'}><Plus/></Button>
                        <Button variant="secondary" onClick={() => adjustBet('half')} disabled={gameState === 'playing'}>x0.5</Button>
                        <Button variant="secondary" onClick={() => adjustBet('double')} disabled={gameState === 'playing'}>x2.0</Button>
                         <Button size="icon" variant="secondary" disabled={gameState === 'playing'}><Coins/></Button>
                    </div>
                    
                    <div className="flex items-center gap-4">
                        <Label>Difficulty</Label>
                        <Select value={difficulty} onValueChange={(v) => setDifficulty(v as Difficulty)} disabled={gameState === 'playing'}>
                            <SelectTrigger className="bg-gray-800 border-gray-700">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Easy">Easy ({difficultySettings['Easy'].lanes - difficultySettings['Easy'].cars} safe)</SelectItem>
                                <SelectItem value="Medium">Medium ({difficultySettings['Medium'].lanes - difficultySettings['Medium'].cars} safe)</SelectItem>
                                <SelectItem value="Hard">Hard ({difficultySettings['Hard'].lanes - difficultySettings['Hard'].cars} safe)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {gameState === 'betting' || gameState === 'lost' ? (
                        <Button className="w-full h-14 text-lg font-bold bg-green-500 hover:bg-green-600 text-white" onClick={startGame}>
                            Play
                        </Button>
                    ) : (
                        <Button className="w-full h-14 text-lg font-bold bg-yellow-500 hover:bg-yellow-600 text-black" onClick={cashOut}>
                            Cashout ₹{potentialWinnings.toFixed(2)}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}



"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';

const CrashGame = () => {
    const [gameState, setGameState] = useState<'waiting' | 'counting' | 'crashed'>('waiting');
    const [multiplier, setMultiplier] = useState(1.00);
    const [crashPoint, setCrashPoint] = useState(1.00);
    const [waitTimer, setWaitTimer] = useState(10);
    const [roundId, setRoundId] = useState('');

    const generateRoundId = () => {
        return `R-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }

    const startNewRound = () => {
        setRoundId(generateRoundId());
        setGameState('waiting');
        setWaitTimer(10);
        setMultiplier(1.00);
        // Random crash point between 1.01x and 100.00x for demonstration
        setCrashPoint(parseFloat((Math.random() * 99 + 1.01).toFixed(2)));
    };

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
            const interval = setInterval(() => {
                setMultiplier(prev => {
                    const newMultiplier = parseFloat((prev + 0.01).toFixed(2));
                    if (newMultiplier >= crashPoint) {
                        clearInterval(interval);
                        setGameState('crashed');
                        return crashPoint;
                    }
                    if (newMultiplier >= 10000) {
                        clearInterval(interval);
                        setGameState('crashed');
                        return 10000;
                    }
                    return newMultiplier;
                });
            }, 50); // Speed of multiplier increase

            return () => clearInterval(interval);
        }
    }, [gameState, crashPoint]);

    // Crashed state logic
    useEffect(() => {
        if (gameState === 'crashed') {
            const timer = setTimeout(() => {
                startNewRound();
            }, 3000); // 3-second delay after crash before starting new round wait
            return () => clearTimeout(timer);
        }
    }, [gameState]);


    const renderContent = () => {
        switch(gameState) {
            case 'waiting':
                return (
                    <div className="text-center">
                        <p className="text-2xl font-semibold text-gray-400">Next round in...</p>
                        <p className="text-6xl font-bold text-white">{waitTimer}</p>
                    </div>
                );
            case 'counting':
                 return <p className="text-7xl font-bold text-green-400">{multiplier.toFixed(2)}x</p>;
            case 'crashed':
                return (
                    <div className="text-center">
                        <p className="text-3xl font-semibold text-red-500">Crashed!</p>
                        <p className="text-6xl font-bold text-red-600">{multiplier.toFixed(2)}x</p>
                    </div>
                );
        }
    }

    return (
         <div className="flex flex-col items-center justify-start min-h-screen bg-background p-4 pt-8">
            <Card className="w-full max-w-[600px] h-[200px] border-2 border-white bg-black">
                <CardContent className="h-full flex flex-col items-center justify-center relative">
                    {renderContent()}
                    <div className="absolute bottom-2 left-2 text-xs text-gray-500 font-mono">
                        Round ID: {roundId}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};


export default function AviatorPage() {
    return <CrashGame />;
}

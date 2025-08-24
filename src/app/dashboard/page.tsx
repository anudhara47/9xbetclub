"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeftRight, ChevronLeft, ChevronRight, Crown, Download, Flame, Gamepad2, Gift, Home, Clapperboard, Fish, DollarSign, User, Award, RefreshCw, Star, Trophy } from 'lucide-react';

const GameCard = ({ imageUrl, title, subtext, dataAiHint }: { imageUrl: string, title: string, subtext: string, dataAiHint: string }) => (
    <Card className="overflow-hidden border-2 border-primary/20 bg-card/80">
        <CardContent className="p-0">
            <Image
                src={imageUrl}
                alt={title}
                width={300}
                height={200}
                className="w-full h-auto object-cover"
                data-ai-hint={dataAiHint}
            />
            <div className="p-3 bg-secondary/50">
                <h3 className="font-bold text-sm text-foreground">{title}</h3>
                <p className="text-xs text-muted-foreground">{subtext}</p>
            </div>
        </CardContent>
    </Card>
);

const WinningRow = ({ game, user, amount }: { game: string, user: string, amount: string }) => (
    <div className="flex items-center justify-between py-2 border-b border-primary/10">
        <div className="flex items-center">
            <Image src="https://placehold.co/32x32.png" alt="game icon" width={24} height={24} className="mr-3" data-ai-hint="colorful abstract" />
            <span className="text-sm">{game}</span>
        </div>
        <span className="text-sm text-muted-foreground">{user}</span>
        <span className="text-sm font-semibold text-primary">₹{amount}</span>
    </div>
);

export default function Dashboard() {
    const router = useRouter();

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
        router.push('/');
    };

    return (
        <div className="bg-background text-foreground min-h-screen font-body">
            <header className="p-4 bg-card shadow-md">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-primary">9XBETCLUB</h1>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon">
                            <Download className="h-5 w-5" />
                        </Button>
                        <Button onClick={handleLogout} variant="destructive" size="sm">Log Out</Button>
                    </div>
                </div>

                <Card className="mt-4 bg-secondary/30 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                            <span>Wallet balance</span>
                            <RefreshCw className="h-4 w-4 cursor-pointer" />
                        </div>
                        <div className="text-2xl font-bold text-foreground mt-1">
                            ₹267.97
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <Button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg">
                                <ArrowLeftRight className="mr-2 h-4 w-4" /> Withdraw
                            </Button>
                            <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg">
                                <DollarSign className="mr-2 h-4 w-4" /> Deposit
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-3 mt-4">
                    <Button size="lg" className="h-auto py-3 bg-gradient-to-r from-orange-400 to-pink-500 text-white font-bold text-base shadow-lg">
                        <Gift className="mr-2" /> Wheel of fortune
                    </Button>
                    <Button size="lg" className="h-auto py-3 bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-base shadow-lg">
                        <Crown className="mr-2" /> VIP privileges
                    </Button>
                </div>

            </header>

            <main className="pb-24">
                <Tabs defaultValue="lobby" className="w-full">
                    <TabsList className="grid w-full grid-cols-5 bg-card/80 backdrop-blur-sm sticky top-0 z-10 rounded-none">
                        <TabsTrigger value="lobby"><Flame className="mr-1 h-4 w-4" />Lobby</TabsTrigger>
                        <TabsTrigger value="mini-game"><Gamepad2 className="mr-1 h-4 w-4" />Mini game</TabsTrigger>
                        <TabsTrigger value="slots"><Clapperboard className="mr-1 h-4 w-4" />Slots</TabsTrigger>
                        <TabsTrigger value="card"><Award className="mr-1 h-4 w-4" />Card</TabsTrigger>
                        <TabsTrigger value="fishing"><Fish className="mr-1 h-4 w-4" />Fishing</TabsTrigger>
                    </TabsList>

                    <TabsContent value="lobby" className="p-4">
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-lg font-semibold flex items-center"><Star className="mr-2 h-5 w-5 text-yellow-400" /> Recommended Games</h2>
                            <div className="flex gap-2">
                                <Button variant="outline" size="icon" className="h-8 w-8"><ChevronLeft className="h-4 w-4" /></Button>
                                <Button variant="outline" size="icon" className="h-8 w-8"><ChevronRight className="h-4 w-4" /></Button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <GameCard imageUrl="https://placehold.co/300x200.png" title="AVIATOR" subtext="TB GAME" dataAiHint="plane game" />
                            <GameCard imageUrl="https://placehold.co/300x200.png" title="CRICKET" subtext="TB GAME" dataAiHint="cricket game" />
                            <GameCard imageUrl="https://placehold.co/300x200.png" title="CHICKEN ROAD 2" subtext="TB GAME" dataAiHint="chicken cartoon" />
                        </div>

                        <div className="mt-8">
                             <h2 className="text-lg font-semibold flex items-center mb-2">Lottery</h2>
                             <p className="text-sm text-muted-foreground mb-4">The games are independently developed by our team, fun, fair, and safe</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                               <GameCard imageUrl="https://placehold.co/300x200.png" title="WIN GO" subtext="Lottery" dataAiHint="bingo lottery" />
                               <GameCard imageUrl="https://placehold.co/300x200.png" title="K3" subtext="Lottery" dataAiHint="dice game" />
                               <GameCard imageUrl="https://placehold.co/300x200.png" title="5D" subtext="Lottery" dataAiHint="lottery balls" />
                               <GameCard imageUrl="https://placehold.co/300x200.png" title="TRX WIN" subtext="Lottery" dataAiHint="crypto coin" />
                            </div>
                        </div>

                        <div className="mt-8">
                            <Button variant="destructive" className="w-full mb-4 font-bold">Look Super Jackpot</Button>
                            <Card className="bg-card/80 border-primary/20">
                                <CardContent className="p-4">
                                    <h2 className="text-lg font-semibold flex items-center mb-2"><Trophy className="mr-2 h-5 w-5 text-yellow-400" /> Winning information</h2>
                                    <div className="flex justify-between text-muted-foreground text-xs mb-2">
                                        <span>Game</span>
                                        <span>User</span>
                                        <span>Winning amount</span>
                                    </div>
                                    <div className="space-y-1">
                                      <WinningRow game="Wickets9" user="Mem***OTG" amount="200.00" />
                                      <WinningRow game="Wickets9" user="Mem***DNJ" amount="600.00" />
                                      <WinningRow game="Wickets9" user="Mem***EKJ" amount="200.00" />
                                      <WinningRow game="Wickets9" user="Mem***FLK" amount="200.00" />
                                      <WinningRow game="Wickets9" user="Mem***LWT" amount="400.00" />
                                      <WinningRow game="Card365" user="Mem***FYI" amount="197.00" />
                                      <WinningRow game="Card365" user="Mem***AOK" amount="788.00" />
                                      <WinningRow game="Wickets9" user="Mem***RHN" amount="800.00" />
                                      <WinningRow game="Card365" user="Mem***KJZ" amount="1,600.00" />
                                      <WinningRow game="Card365" user="Mem***EQI" amount="591.00" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <footer className="fixed bottom-0 left-0 right-0 bg-card border-t border-primary/20 shadow-lg p-2 z-20">
                <div className="flex justify-around items-center">
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-primary">
                        <Home className="h-6 w-6" />
                        <span className="text-xs mt-1">Home</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <Award className="h-6 w-6" />
                        <span className="text-xs mt-1">Activity</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center scale-125 -translate-y-3 bg-red-500 text-white rounded-full shadow-lg w-16 h-16 border-4 border-background">
                         <span className="text-lg font-bold">GO</span>
                         <span className="text-xs">Get ₹500</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <DollarSign className="h-6 w-6" />
                        <span className="text-xs mt-1">Promotion</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <User className="h-6 w-6" />
                        <span className="text-xs mt-1">Account</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}

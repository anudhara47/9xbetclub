
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeftRight, ChevronLeft, ChevronRight, Crown, Download, Flame, Gamepad2, Gift, Home, Clapperboard, Fish, DollarSign, User, Award, RefreshCw, Star, Trophy, BarChart2, MessageCircle, Dot, Plane, Rocket, Dices, Coins, Puzzle, Ticket, Bomb, CircleDashed } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';

const GameCard = ({ icon, title, subtext, onClick }: { icon: React.ReactNode, title: string, subtext: string, onClick?: () => void }) => (
    <Card className="overflow-hidden border-2 border-primary/20 bg-card/80" onClick={onClick}>
        <CardContent className="p-0">
            <div className="flex items-center justify-center h-32 bg-secondary/20 text-primary">
                {icon}
            </div>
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

const LeaderboardListItem = ({ rank, avatar, user, amount }: { rank: number; avatar: string; user: string; amount: string }) => (
    <div className="flex items-center justify-between py-3 px-4">
        <div className="flex items-center">
            <span className="text-lg font-bold w-8 text-center">{rank}</span>
            <div className="w-10 h-10 rounded-full mr-3 flex items-center justify-center text-2xl">
                {avatar}
            </div>
            <span className="text-sm font-semibold">{user}</span>
        </div>
        <span className="text-sm font-bold text-primary">₹{amount}</span>
    </div>
);

const PodiumItem = ({ rank, avatar, user, amount, bgColor, textColor, crown }: { rank: number; avatar: string; user: string; amount: string; bgColor: string; textColor: string; crown?: boolean }) => (
    <div className={`flex flex-col items-center p-3 rounded-xl shadow-lg relative ${bgColor}`}>
        {crown && <Crown className="absolute -top-3 text-yellow-400 h-6 w-6" />}
        <div className="w-16 h-16 rounded-full border-4 border-white mb-2 flex items-center justify-center text-4xl bg-background/20">
            {avatar}
        </div>
        <span className="text-2xl font-black" style={{ color: textColor }}>{rank}</span>
        <p className={`font-bold ${textColor}`}>{user}</p>
        <p className="text-xs font-semibold" style={{ color: textColor }}>₹{amount}</p>
    </div>
);

type Winning = {
    game: string;
    user: string;
    amount: string;
};

const allWinnings: Winning[] = [
    { game: "Wickets9", user: "Mem***OTG", amount: "200.00" },
    { game: "Wickets9", user: "Mem***DNJ", amount: "600.00" },
    { game: "Wickets9", user: "Mem***EKJ", amount: "200.00" },
    { game: "Wickets9", user: "Mem***FLK", amount: "200.00" },
    { game: "Wickets9", user: "Mem***LWT", amount: "400.00" },
    { game: "Card365", user: "Mem***FYI", amount: "197.00" },
    { game: "Card365", user: "Mem***AOK", amount: "788.00" },
    { game: "Wickets9", user: "Mem***RHN", amount: "800.00" },
    { game: "Card365", user: "Mem***KJZ", amount: "1,600.00" },
    { game: "Card365", user: "Mem***EQI", amount: "591.00" },
    { game: "Aviator", user: "Play***er1", amount: "1250.00" },
    { game: "Slots777", user: "Win***nerX", amount: "350.50" },
    { game: "K3", user: "Lucky***7", amount: "980.00" },
    { game: "5D", user: "Big***Win", amount: "2500.00" },
    { game: "TRX Win", user: "Cryp***toK", amount: "450.00" },
];

type LeaderboardUser = {
    avatar: string;
    user: string;
    amount: string;
};

const initialLeaderboard: LeaderboardUser[] = [
    { avatar: "👩", user: "Mem***6YM", amount: "33,635,181.72" },
    { avatar: "👨", user: "Mem***UDY", amount: "9,130,020.80" },
    { avatar: "👨", user: "Mem***OPN", amount: "8,450,140.16" },
    { avatar: "👩", user: "Mem***OUI", amount: "7,556,330.00" },
    { avatar: "👨", user: "Mem***FCQ", amount: "4,220,070.00" },
    { avatar: "👩", user: "Mem***AN5", amount: "3,384,363.20" },
    { avatar: "👨", user: "Mem***PZV", amount: "2,842,000.00" },
    { avatar: "👩", user: "Mem***VM4", amount: "2,152,688.00" },
    { avatar: "👨", user: "AVA****TAR", amount: "1,823,933.01" },
    { avatar: "👩", user: "Mem***...", amount: "1,740,000.00" },
];

function shuffleArray(array: any[]) {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
}

export default function Dashboard() {
    const router = useRouter();
    const [winnings, setWinnings] = useState<Winning[]>(allWinnings.slice(0, 10));
    const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>(initialLeaderboard);
    const { balance, isLoaded } = useBalance();
    const [isRefreshing, setIsRefreshing] = useState(false);

    const handleRefreshBalance = () => {
        if (isRefreshing) return;
        setIsRefreshing(true);
        setTimeout(() => {
            setIsRefreshing(false);
        }, 1500);
    };

    useEffect(() => {
        let currentIndex = 10;
        const winningsInterval = setInterval(() => {
            setWinnings(prevWinnings => {
                const nextWinner = allWinnings[currentIndex % allWinnings.length];
                currentIndex++;
                const updatedWinnings = [nextWinner, ...prevWinnings.slice(0, 9)];
                return updatedWinnings;
            });
        }, 2000);

        const leaderboardInterval = setInterval(() => {
            setLeaderboard(shuffleArray(initialLeaderboard));
        }, 10 * 60 * 1000); // 10 minutes

        return () => {
            clearInterval(winningsInterval);
            clearInterval(leaderboardInterval);
        };
    }, []);

    const [podium, list] = [leaderboard.slice(0, 3), leaderboard.slice(3)];


    return (
        <div className="bg-background text-foreground min-h-screen font-body">
            <header className="p-4 bg-card shadow-md">
                <div className="flex items-center justify-between">
                    <Image src="/logo.png" alt="9xbetclub logo" width={140} height={40} />
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon">
                            <Download className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

                <Card className="mt-4 bg-secondary/30 border-primary/20">
                    <CardContent className="p-4">
                        <div className="flex justify-between items-center text-sm text-muted-foreground">
                            <span>Wallet balance</span>
                            <RefreshCw 
                                className={`h-4 w-4 cursor-pointer ${isRefreshing ? 'animate-spin' : ''}`}
                                onClick={handleRefreshBalance}
                            />
                        </div>
                        <div className="text-2xl font-bold text-foreground mt-1">
                            {isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : 'Loading...'}
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-4">
                            <Button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg" onClick={() => router.push('/withdraw')}>
                                <ArrowLeftRight className="mr-2 h-4 w-4" /> Withdraw
                            </Button>
                            <Button className="bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg" onClick={() => router.push('/deposit')}>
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
                    <TabsList className="flex justify-center w-full bg-card/80 backdrop-blur-sm sticky top-0 z-10 rounded-none overflow-x-auto">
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
                           <GameCard icon={<Plane size={48} />} title="Aviator" subtext="Crash Game" onClick={() => router.push('/aviator')} />
                           <GameCard icon={<Ticket size={48} />} title="CRICKET" subtext="TB GAME" />
                           <GameCard icon={<Puzzle size={48} />} title="CHICKEN ROAD 2" subtext="TB GAME" onClick={() => router.push('/chicken-road')}/>
                           <GameCard icon={<Bomb size={48} />} title="Mines" subtext="TB GAME" onClick={() => router.push('/mines')}/>
                           <GameCard icon={<CircleDashed size={48} />} title="Vortex" subtext="Crash Game" onClick={() => router.push('/vortex')} />
                        </div>

                        <div className="mt-8">
                             <h2 className="text-lg font-semibold flex items-center">Lottery</h2>
                             <p className="text-sm text-muted-foreground mb-4">The games are independently developed by our team, fun, fair, and safe</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                               <GameCard icon={<Rocket size={48} />} title="WIN GO" subtext="Lottery" onClick={() => router.push('/win-go')}/>
                               <GameCard icon={<Dices size={48} />} title="K3" subtext="Lottery" />
                               <GameCard icon={<Dices size={48} />} title="5D" subtext="Lottery" />
                               <GameCard icon={<Coins size={48} />} title="TRX WIN" subtext="Lottery" />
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
                                      {winnings.map((winning, index) => (
                                          <WinningRow key={index} {...winning} />
                                      ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        
                        <div className="mt-8">
                            <h2 className="text-lg font-semibold flex items-center mb-4"><BarChart2 className="mr-2 h-5 w-5 text-primary" /> Today's earnings chart</h2>
                            <Card className="bg-card/80 border-primary/20">
                                <CardContent className="p-4">
                                    <div className="grid grid-cols-3 items-end gap-2 mb-4">
                                        <div className="order-2">
                                            <PodiumItem rank={2} {...podium[1]} bgColor="bg-orange-400/20" textColor="text-orange-400" />
                                        </div>
                                        <div className="order-1">
                                            <PodiumItem rank={1} {...podium[0]} bgColor="bg-pink-500/20" textColor="text-pink-500" crown />
                                        </div>
                                        <div className="order-3">
                                            <PodiumItem rank={3} {...podium[2]} bgColor="bg-yellow-400/20" textColor="text-yellow-400" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        {list.map((user, index) => (
                                          <LeaderboardListItem key={index} rank={index + 4} {...user} />
                                        ))}
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                        
                        <div className="mt-8">
                            <Card className="bg-card/80 border-primary/20">
                                <CardContent className="p-4 text-sm text-muted-foreground">
                                    <div className="flex justify-center mb-4">
                                        <div className="flex items-center justify-center h-12 w-12 rounded-full border-2 border-destructive text-destructive font-bold text-lg">
                                            +18
                                        </div>
                                    </div>
                                    <ul className="space-y-3">
                                        <li className="flex items-start">
                                            <Dot className="h-5 w-5 mr-1 text-primary flex-shrink-0" />
                                            <span>The platform advocates fairness, justice, and openness. We mainly operate fair lottery, blockchain games, live casinos, and slot machine games.</span>
                                        </li>
                                        <li className="flex items-start">
                                            <Dot className="h-5 w-5 mr-1 text-primary flex-shrink-0" />
                                            <span>9xbetclub works with more than 10,000 online live game dealers and slot games, all of which are verified fair games.</span>
                                        </li>
                                        <li className="flex items-start">
                                            <Dot className="h-5 w-5 mr-1 text-primary flex-shrink-0" />
                                            <span>9xbetclub supports fast deposit and withdrawal, and look forward to your joining. Gambling can be addictive, please play rationally. 9xbetclub only accepts users over the age of 18.</span>
                                        </li>
                                    </ul>
                                </CardContent>
                            </Card>
                            <Button className="w-full mt-4 bg-destructive hover:bg-destructive/90 text-destructive-foreground font-bold text-lg h-12">
                                <Image src="https://placehold.co/24x24.png" width={24} height={24} alt="9xbetclub logo" className="mr-2" data-ai-hint="red square logo" />
                                Add to Desktop
                            </Button>
                        </div>

                    </TabsContent>
                     <TabsContent value="mini-game" className="p-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                           <GameCard icon={<Plane size={48} />} title="Aviator" subtext="Crash Game" onClick={() => router.push('/aviator')} />
                           <GameCard icon={<Puzzle size={48} />} title="CHICKEN ROAD 2" subtext="TB GAME" onClick={() => router.push('/chicken-road')}/>
                           <GameCard icon={<Bomb size={48} />} title="Mines" subtext="TB GAME" onClick={() => router.push('/mines')}/>
                           <GameCard icon={<Rocket size={48} />} title="Limbo" subtext="Crash Game" onClick={() => router.push('/limbo')} />
                        </div>
                    </TabsContent>
                     <TabsContent value="card" className="p-4">
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                           <GameCard icon={<Ticket size={48} />} title="Dragon Tiger" subtext="Card Game" onClick={() => router.push('/dragon-tiger')} />
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <div className="fixed bottom-24 right-4 z-20">
                <Button variant="destructive" size="icon" className="rounded-full h-12 w-12 shadow-lg">
                    <MessageCircle className="h-6 w-6" />
                </Button>
            </div>

            <footer className="fixed bottom-0 left-0 right-0 bg-card border-t border-primary/20 shadow-lg p-2 z-20">
                <div className="flex justify-around items-center">
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-primary" onClick={() => router.push('/dashboard')}>
                        <Home className="h-6 w-6" />
                        <span className="text-xs mt-1">Home</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <Award className="h-6 w-6" />
                        <span className="text-xs mt-1">Activity</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <Gift className="h-6 w-6" />
                        <span className="text-xs mt-1">Gifts</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <DollarSign className="h-6 w-6" />
                        <span className="text-xs mt-1">Promotion</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground" onClick={() => router.push('/account')}>
                        <User className="h-6 w-6" />
                        <span className="text-xs mt-1">Account</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}

    

    

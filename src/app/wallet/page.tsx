
"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CircularProgress } from '@/components/ui/circular-progress';
import { 
    Home, 
    Award, 
    Gift, 
    DollarSign, 
    User,
    ChevronLeft,
    MessageCircle
} from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';

const ActionIcon = ({ icon, text, onClick }: { icon: React.ReactNode, text: string, onClick?: () => void }) => (
    <div className="flex flex-col items-center gap-2" onClick={onClick}>
        <div className="w-12 h-12 flex items-center justify-center bg-gray-100 dark:bg-zinc-800 rounded-lg">
            {icon}
        </div>
        <span className="text-xs font-medium text-muted-foreground">{text}</span>
    </div>
);

export default function WalletPage() {
    const router = useRouter();
    const { balance, isLoaded } = useBalance();

    return (
        <div className="bg-gray-50 dark:bg-background text-foreground min-h-screen font-body pb-24">
            
            <header className="p-4 bg-destructive text-white flex items-center sticky top-0 z-10 shadow-md">
                 <Button variant="ghost" size="icon" className="mr-2 text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold mx-auto pr-8">Wallet</h1>
            </header>

            <div className="bg-destructive text-white text-center p-6 rounded-b-3xl">
                <div className="inline-block bg-white/20 p-3 rounded-full mb-2">
                   <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12V8H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v4"/><path d="M4 12v8h16v-8"/><path d="M12 12v8"/></svg>
                </div>
                <p className="text-sm opacity-90">Total balance</p>
                <p className="text-4xl font-bold">{isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : 'Loading...'}</p>
                 <div className="grid grid-cols-2 gap-4 mt-4 text-sm">
                    <div>
                        <p className="font-bold">31582</p>
                        <p className="opacity-80">Total amount</p>
                    </div>
                    <div>
                        <p className="font-bold">27170</p>
                        <p className="opacity-80">Total deposit amount</p>
                    </div>
                </div>
            </div>

            <main className="p-4 space-y-6 -mt-8">
                <Card className="shadow-lg">
                    <CardContent className="p-4 grid grid-cols-2 gap-4 items-center">
                        <div className="flex flex-col items-center text-center">
                            <div className="relative w-24 h-24">
                                <CircularProgress value={100} strokeWidth={8} />
                                <div className="absolute inset-0 flex items-center justify-center font-bold text-lg">
                                    100%
                                </div>
                            </div>
                            <p className="mt-2 font-bold">{isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : '...'}</p>
                            <p className="text-xs text-muted-foreground">Main wallet</p>
                        </div>
                         <div className="flex flex-col items-center text-center">
                            <div className="relative w-24 h-24">
                                <CircularProgress value={0} strokeWidth={8} />
                                <div className="absolute inset-0 flex items-center justify-center font-bold text-lg">
                                    0%
                                </div>
                            </div>
                            <p className="mt-2 font-bold">₹0.00</p>
                            <p className="text-xs text-muted-foreground">3rd party wallet</p>
                        </div>
                    </CardContent>
                </Card>

                <Button className="w-full bg-destructive text-white h-12 rounded-full font-bold text-base shadow-lg">
                    Main wallet transfer
                </Button>

                <div className="grid grid-cols-4 gap-4 text-center">
                    <ActionIcon icon={<Image src="https://placehold.co/48x48.png" alt="deposit" width={28} height={28} data-ai-hint="wallet icon"/>} text="Deposit" onClick={() => router.push('/deposit')}/>
                    <ActionIcon icon={<Image src="https://placehold.co/48x48.png" alt="withdraw" width={28} height={28} data-ai-hint="card icon"/>} text="Withdraw" onClick={() => router.push('/withdraw')}/>
                    <ActionIcon icon={<Image src="https://placehold.co/48x48.png" alt="deposit history" width={28} height={28} data-ai-hint="document icon"/>} text="Deposit history"/>
                    <ActionIcon icon={<Image src="https://placehold.co/48x48.png" alt="withdrawal history" width={28} height={28} data-ai-hint="money history"/>} text="Withdrawal history"/>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Card className="shadow-sm">
                        <CardContent className="p-4 text-center">
                            <p className="font-bold text-muted-foreground">0.00</p>
                            <p className="text-sm text-muted-foreground">ARGame</p>
                        </CardContent>
                    </Card>
                     <Card className="shadow-sm bg-destructive text-white">
                        <CardContent className="p-4 text-center">
                            <p className="font-bold">{isLoaded ? (balance ?? 0).toFixed(2) : '...'}</p>
                            <p className="text-sm">Lottery</p>
                        </CardContent>
                    </Card>
                </div>
            </main>

            <div className="fixed bottom-24 right-4 z-20">
                <Button variant="destructive" size="icon" className="rounded-full h-14 w-14 shadow-lg bg-red-500 hover:bg-red-600">
                    <MessageCircle className="h-7 w-7" />
                </Button>
            </div>

            <footer className="fixed bottom-0 left-0 right-0 bg-white dark:bg-card border-t dark:border-primary/20 shadow-lg p-2 z-20">
                <div className="flex justify-around items-center">
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground" onClick={() => router.push('/dashboard')}>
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
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-primary" onClick={() => router.push('/account')}>
                        <User className="h-6 w-6" />
                        <span className="text-xs mt-1">Account</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}

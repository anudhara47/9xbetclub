
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogClose
} from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { 
    Home, 
    Award, 
    Gift, 
    DollarSign, 
    User, 
    ChevronRight, 
    RefreshCw, 
    Copy,
    ShieldCheck,
    Wallet,
    Landmark,
    ArrowDownToLine,
    ArrowUpFromLine,
    History,
    ListCollapse,
    Bell,
    BarChart3,
    Languages,
    MessageCircle,
    Crown,
    Settings,
    FileText,
    Megaphone,
    Smile,
    BookOpen,
    Info,
    LogOut
} from 'lucide-react';

const IconCard = ({ icon, text }: { icon: React.ReactNode, text: string }) => (
    <div className="flex flex-col items-center gap-2">
        {icon}
        <span className="text-xs font-medium">{text}</span>
    </div>
);

const HistoryCard = ({ icon, title, subtitle }: { icon: React.ReactNode, title: string, subtitle: string }) => (
    <Card className="bg-card/80">
        <CardContent className="p-4 flex items-center gap-4">
            {icon}
            <div>
                <p className="font-semibold text-sm">{title}</p>
                <p className="text-xs text-muted-foreground">{subtitle}</p>
            </div>
        </CardContent>
    </Card>
);

const ListItem = ({ icon, title, rightContent, hasBadge, onClick }: { icon: React.ReactNode, title: string, rightContent: React.ReactNode, hasBadge?: boolean, onClick?: () => void }) => (
    <div className="flex items-center justify-between p-4 bg-card/80 rounded-lg" onClick={onClick}>
        <div className="flex items-center gap-3">
            {icon}
            <span className="font-medium text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
            {hasBadge && <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center">13</Badge>}
            {rightContent}
        </div>
    </div>
);

const ServiceCenterItem = ({ icon, text, onClick }: { icon: React.ReactNode, text: string, onClick?: () => void }) => (
    <div className="flex flex-col items-center gap-2" onClick={onClick}>
        <div className="h-10 w-10 flex items-center justify-center bg-destructive/10 rounded-lg text-destructive">
            {icon}
        </div>
        <span className="text-xs font-medium text-muted-foreground">{text}</span>
    </div>
);


export default function AccountPage() {
    const router = useRouter();
    const [nickname, setNickname] = useState("DEVIL47K");
    const [avatarUrl, setAvatarUrl] = useState("https://placehold.co/80x80.png");
    const [currentTime, setCurrentTime] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("en");

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedNickname = localStorage.getItem('nickname');
            const storedAvatar = localStorage.getItem('avatarUrl');
            if (storedNickname) {
                setNickname(storedNickname);
            }
            if (storedAvatar) {
                setAvatarUrl(storedAvatar);
            }
        }

        const timer = setInterval(() => {
            const now = new Date();
            const options: Intl.DateTimeFormatOptions = {
                timeZone: 'Asia/Kolkata',
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false
            };
            
            const formatter = new Intl.DateTimeFormat('en-GB', options);
            const parts = formatter.formatToParts(now);
            
            const partValue = (type: string) => parts.find(part => part.type === type)?.value || '';
            
            const year = partValue('year');
            const month = partValue('month');
            const day = partValue('day');
            const hour = partValue('hour');
            const minute = partValue('minute');
            const second = partValue('second');

            setCurrentTime(`${day}/${month}/${year} ${hour}:${minute}:${second}`);
        }, 1000);

        return () => clearInterval(timer);
    }, []);

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
        router.push('/');
    };

    const languages = [
        { id: 'en', name: 'English' },
        { id: 'hi', name: 'Hindi' },
        { id: 'es', name: 'Spanish' },
        { id: 'fr', name: 'French' },
    ];
    
    const getLanguageName = (id: string) => {
        return languages.find(lang => lang.id === id)?.name || 'English';
    }


    return (
        <div className="bg-background text-foreground min-h-screen font-body pb-24">
            
            <header className="p-4 bg-destructive/10">
                <div className="flex items-center gap-4">
                    <Image 
                        src={avatarUrl}
                        alt="User Avatar"
                        width={64}
                        height={64}
                        className="rounded-full border-2 border-white object-cover aspect-square"
                        data-ai-hint="woman"
                    />
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg font-bold">{nickname}</h1>
                            <Badge className="bg-yellow-400 text-black">
                                <ShieldCheck className="h-3 w-3 mr-1" />
                                VIP1
                            </Badge>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-xs bg-orange-400/80 text-white px-2 py-1 rounded-full">
                            <span>UID: 927417</span>
                            <Copy className="h-3 w-3 cursor-pointer" />
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">{currentTime}</p>
                    </div>
                </div>
            </header>

            <main className="p-4 space-y-6">
                <Card className="bg-gradient-to-r from-red-400 to-red-500 text-white rounded-2xl -mt-16 mx-2 shadow-lg">
                    <CardContent className="p-4">
                        <div className="flex justify-between items-center">
                            <div>
                                <p className="text-sm opacity-90">Total balance</p>
                                <p className="text-2xl font-bold flex items-center gap-2">
                                    ₹267.97
                                    <RefreshCw className="h-4 w-4 cursor-pointer" />
                                </p>
                            </div>
                            <Button variant="secondary" className="bg-white/90 text-destructive hover:bg-white rounded-full" onClick={() => router.push('/wallet')}>Enter wallet</Button>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-center mt-4">
                            <IconCard icon={<Wallet className="h-6 w-6 text-white/90"/>} text="ARWallet" />
                            <IconCard icon={<ArrowDownToLine className="h-6 w-6 text-white/90"/>} text="Deposit" />
                            <IconCard icon={<ArrowUpFromLine className="h-6 w-6 text-white/90"/>} text="Withdraw" />
                            <IconCard icon={<Crown className="h-6 w-6 text-white/90"/>} text="VIP" />
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                    <HistoryCard icon={<History className="h-6 w-6 text-primary"/>} title="Game History" subtitle="My game history" />
                    <HistoryCard icon={<ListCollapse className="h-6 w-6 text-primary"/>} title="Transaction" subtitle="My transaction history" />
                    <HistoryCard icon={<Landmark className="h-6 w-6 text-primary"/>} title="Deposit" subtitle="My deposit history" />
                    <HistoryCard icon={<Wallet className="h-6 w-6 text-primary"/>} title="Withdraw" subtitle="My withdraw history" />
                </div>
                
                <div className="space-y-3">
                    <ListItem 
                        icon={<Bell className="h-5 w-5 text-primary" />} 
                        title="Notification"
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                        hasBadge={true}
                    />
                    <ListItem 
                        icon={<Gift className="h-5 w-5 text-primary" />} 
                        title="Gifts"
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    />
                     <ListItem 
                        icon={<BarChart3 className="h-5 w-5 text-primary" />} 
                        title="Game statistics"
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    />
                    <Dialog>
                        <DialogTrigger asChild>
                             <ListItem 
                                icon={<Languages className="h-5 w-5 text-primary" />} 
                                title="Language"
                                rightContent={
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">{getLanguageName(selectedLanguage)}</span>
                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                }
                            />
                        </DialogTrigger>
                         <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Select Language</DialogTitle>
                            </DialogHeader>
                            <RadioGroup value={selectedLanguage} onValueChange={setSelectedLanguage} className="py-4 space-y-2">
                               {languages.map((lang) => (
                                    <div key={lang.id} className="flex items-center space-x-2">
                                        <RadioGroupItem value={lang.id} id={lang.id} />
                                        <Label htmlFor={lang.id} className="font-medium">{lang.name}</Label>
                                    </div>
                                ))}
                            </RadioGroup>
                             <DialogClose asChild>
                                <Button type="button">Select</Button>
                            </DialogClose>
                        </DialogContent>
                    </Dialog>
                </div>

                <Card className="bg-card/80">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">Service center</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-y-6 gap-x-4 p-4 pt-0">
                        <ServiceCenterItem icon={<Settings className="h-6 w-6" />} text="Settings" onClick={() => router.push('/settings')} />
                        <ServiceCenterItem icon={<FileText className="h-6 w-6" />} text="Feedback" />
                        <ServiceCenterItem icon={<Megaphone className="h-6 w-6" />} text="Announcement" />
                        <ServiceCenterItem icon={<Smile className="h-6 w-6" />} text="Customer Service" />
                        <ServiceCenterItem icon={<BookOpen className="h-6 w-6" />} text="Beginner's Guide" />
                        <ServiceCenterItem icon={<Info className="h-6 w-6" />} text="About us" />
                    </CardContent>
                </Card>

                <Button variant="outline" className="w-full bg-card/80 border-primary/20" onClick={handleLogout}>
                    <LogOut className="h-5 w-5 mr-2" />
                    Log out
                </Button>
                
                 <div className="fixed bottom-24 right-4 z-20">
                    <Button variant="destructive" size="icon" className="rounded-full h-12 w-12 shadow-lg">
                        <MessageCircle className="h-6 w-6" />
                    </Button>
                </div>
            </main>

            <footer className="fixed bottom-0 left-0 right-0 bg-card border-t border-primary/20 shadow-lg p-2 z-20">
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

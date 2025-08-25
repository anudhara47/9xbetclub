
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
import { useBalance } from '@/hooks/use-balance';

const IconCard = ({ icon, text, onClick }: { icon: React.ReactNode, text: string, onClick?: () => void }) => (
    <div className="flex flex-col items-center gap-2" onClick={onClick}>
        {icon}
        <span className="text-xs font-medium">{text}</span>
    </div>
);

const HistoryButton = ({ icon, title, subtitle, onClick }: { icon: React.ReactNode, title: string, subtitle: string, onClick?: () => void }) => (
    <button onClick={onClick} className="w-full p-1 rounded-xl bg-gradient-to-br from-purple-500/80 to-indigo-600/80 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="bg-card/80 backdrop-blur-sm rounded-lg p-4 flex items-center gap-4 h-full">
             <div className="flex-shrink-0 text-primary">
                {icon}
            </div>
            <div>
                <p className="font-semibold text-sm text-left">{title}</p>
                <p className="text-xs text-muted-foreground text-left">{subtitle}</p>
            </div>
        </div>
    </button>
);


const ListItem = ({ icon, title, rightContent, hasBadge, onClick }: { icon: React.ReactNode, title: string, rightContent: React.ReactNode, hasBadge?: boolean, onClick?: () => void }) => (
    <button onClick={onClick} className="w-full flex items-center justify-between p-4 bg-card/80 rounded-lg shadow-md hover:bg-card/90 transition-colors duration-200">
        <div className="flex items-center gap-3">
            {icon}
            <span className="font-medium text-sm">{title}</span>
        </div>
        <div className="flex items-center gap-2">
            {hasBadge && <Badge variant="destructive" className="h-5 w-5 p-0 flex items-center justify-center">5</Badge>}
            {rightContent}
        </div>
    </button>
);

const ServiceCenterItem = ({ icon, text, onClick }: { icon: React.ReactNode, text: string, onClick?: () => void }) => (
    <button onClick={onClick} className="flex flex-col items-center gap-2 group">
        <div className="h-12 w-12 flex items-center justify-center bg-destructive/10 rounded-lg text-destructive group-hover:bg-destructive/20 group-hover:scale-105 transition-all duration-200">
            {icon}
        </div>
        <span className="text-xs font-medium text-muted-foreground">{text}</span>
    </button>
);

const translations = {
    en: {
        totalBalance: 'Total balance',
        enterWallet: 'Enter wallet',
        deposit: 'Deposit',
        withdraw: 'Withdraw',
        vip: 'VIP',
        gameHistory: 'Game History',
        myGameHistory: 'My game history',
        transaction: 'Transaction',
        myTransactionHistory: 'My transaction history',
        depositHistory: 'Deposit',
        myDepositHistory: 'My deposit history',
        withdrawHistory: 'Withdraw',
        myWithdrawHistory: 'My withdraw history',
        notification: 'Notification',
        gifts: 'Gifts',
        gameStatistics: 'Game statistics',
        language: 'Language',
        serviceCenter: 'Service center',
        settings: 'Settings',
        feedback: 'Feedback',
        announcement: 'Announcement',
        customerService: 'Customer Service',
        beginnersGuide: "Beginner's Guide",
        aboutUs: 'About us',
        logout: 'Log out',
        home: 'Home',
        activity: 'Activity',
        promotion: 'Promotion',
        account: 'Account',
        arWallet: 'ARWallet',
    },
    hi: {
        totalBalance: 'कुल शेष',
        enterWallet: 'वॉलेट दर्ज करें',
        deposit: 'जमा',
        withdraw: 'निकालना',
        vip: 'वीआईपी',
        gameHistory: 'खेल इतिहास',
        myGameHistory: 'मेरा खेल इतिहास',
        transaction: 'लेन-देन',
        myTransactionHistory: 'मेरा लेन-देन इतिहास',
        depositHistory: 'जमा इतिहास',
        myDepositHistory: 'मेरा जमा इतिहास',
        withdrawHistory: 'निकासी इतिहास',
        myWithdrawHistory: 'मेरी निकासी का इतिहास',
        notification: 'अधिसूचना',
        gifts: 'उपहार',
        gameStatistics: 'खेल आँकड़े',
        language: 'भाषा',
        serviceCenter: 'सेवा केंद्र',
        settings: 'समायोजन',
        feedback: 'प्रतिक्रिया',
        announcement: 'घोषणा',
        customerService: 'ग्राहक सेवा',
        beginnersGuide: 'शुरुआती के लिए गाइड',
        aboutUs: 'हमारे बारे में',
        logout: 'लॉग आउट',
        home: 'होम',
        activity: 'गतिविधि',
        promotion: 'प्रचार',
        account: 'अकाउंट',
        arWallet: 'एआरवॉलेट',
    },
};

export default function AccountPage() {
    const router = useRouter();
    const [nickname, setNickname] = useState("DEVIL47K");
    const [avatarUrl, setAvatarUrl] = useState("https://placehold.co/80x80.png");
    const [currentTime, setCurrentTime] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState<'en' | 'hi'>("en");
    const { balance, isLoaded } = useBalance();

    const t = translations[selectedLanguage];

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedNickname = localStorage.getItem('nickname');
            const storedAvatar = localStorage.getItem('avatarUrl');
            const storedLang = localStorage.getItem('language') as 'en' | 'hi' | null;

            if (storedNickname) setNickname(storedNickname);
            if (storedAvatar) setAvatarUrl(storedAvatar);
            if (storedLang && (storedLang === 'en' || storedLang === 'hi')) setSelectedLanguage(storedLang);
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

    const handleLanguageChange = (langId: string) => {
        if (langId === 'en' || langId === 'hi') {
            setSelectedLanguage(langId);
            if (typeof window !== 'undefined') {
                localStorage.setItem('language', langId);
            }
        }
    };

    const handleLogout = () => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('authToken');
        }
        router.push('/');
    };

    const languages = [
        { id: 'en', name: 'English' },
        { id: 'hi', name: 'Hindi' },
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
                                <p className="text-sm opacity-90">{t.totalBalance}</p>
                                <p className="text-2xl font-bold flex items-center gap-2">
                                    {isLoaded ? `₹${(balance ?? 0).toFixed(2)}` : 'Loading...'}
                                    <RefreshCw className="h-4 w-4 cursor-pointer" />
                                </p>
                            </div>
                            <Button variant="secondary" className="bg-white/90 text-destructive hover:bg-white rounded-full" onClick={() => router.push('/wallet')}>{t.enterWallet}</Button>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-center mt-4">
                            <IconCard icon={<Wallet className="h-6 w-6 text-white/90"/>} text={t.arWallet} />
                            <IconCard icon={<ArrowDownToLine className="h-6 w-6 text-white/90"/>} text={t.deposit} onClick={() => router.push('/deposit')} />
                            <IconCard icon={<ArrowUpFromLine className="h-6 w-6 text-white/90"/>} text={t.withdraw} onClick={() => router.push('/withdraw')} />
                            <IconCard icon={<Crown className="h-6 w-6 text-white/90"/>} text={t.vip} />
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-2 gap-4">
                    <HistoryButton icon={<History className="h-6 w-6"/>} title={t.gameHistory} subtitle={t.myGameHistory} />
                    <HistoryButton icon={<ListCollapse className="h-6 w-6"/>} title={t.transaction} subtitle={t.myTransactionHistory} />
                    <HistoryButton icon={<Landmark className="h-6 w-6"/>} title={t.depositHistory} subtitle={t.myDepositHistory} />
                    <HistoryButton icon={<Wallet className="h-6 w-6"/>} title={t.withdrawHistory} subtitle={t.myWithdrawHistory} />
                </div>
                
                <div className="space-y-3">
                    <ListItem 
                        icon={<Bell className="h-5 w-5 text-primary" />} 
                        title={t.notification}
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                        hasBadge={true}
                        onClick={() => router.push('/notifications')}
                    />
                    <ListItem 
                        icon={<Gift className="h-5 w-5 text-primary" />} 
                        title={t.gifts}
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    />
                     <ListItem 
                        icon={<BarChart3 className="h-5 w-5 text-primary" />} 
                        title={t.gameStatistics}
                        rightContent={<ChevronRight className="h-5 w-5 text-muted-foreground" />}
                    />
                    <Dialog>
                        <DialogTrigger asChild>
                             <ListItem 
                                icon={<Languages className="h-5 w-5 text-primary" />} 
                                title={t.language}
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
                            <RadioGroup value={selectedLanguage} onValueChange={handleLanguageChange} className="py-4 space-y-2">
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

                <Card className="bg-card/80 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-base font-semibold">{t.serviceCenter}</CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-3 gap-y-6 gap-x-4 p-4 pt-0">
                        <ServiceCenterItem icon={<Settings className="h-6 w-6" />} text={t.settings} onClick={() => router.push('/settings')} />
                        <ServiceCenterItem icon={<FileText className="h-6 w-6" />} text={t.feedback} />
                        <ServiceCenterItem icon={<Megaphone className="h-6 w-6" />} text={t.announcement} />
                        <ServiceCenterItem icon={<Smile className="h-6 w-6" />} text={t.customerService} />
                        <ServiceCenterItem icon={<BookOpen className="h-6 w-6" />} text={t.beginnersGuide} />
                        <ServiceCenterItem icon={<Info className="h-6 w-6" />} text={t.aboutUs} />
                    </CardContent>
                </Card>

                <Button variant="destructive" className="w-full bg-gradient-to-r from-red-500 to-red-700 shadow-lg h-12" onClick={handleLogout}>
                    <LogOut className="h-5 w-5 mr-2" />
                    {t.logout}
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
                        <span className="text-xs mt-1">{t.home}</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <Award className="h-6 w-6" />
                        <span className="text-xs mt-1">{t.activity}</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <Gift className="h-6 w-6" />
                        <span className="text-xs mt-1">{t.gifts}</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-muted-foreground">
                        <DollarSign className="h-6 w-6" />
                        <span className="text-xs mt-1">{t.promotion}</span>
                    </Button>
                    <Button variant="ghost" className="flex flex-col h-auto items-center text-primary" onClick={() => router.push('/account')}>
                        <User className="h-6 w-6" />
                        <span className="text-xs mt-1">{t.account}</span>
                    </Button>
                </div>
            </footer>
        </div>
    );
}

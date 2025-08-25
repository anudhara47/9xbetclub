
"use client";

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, ArrowRight, Upload, Copy, Wallet, CreditCard, Landmark } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';

const paymentMethods = [
  { name: 'PhonePe', icon: <Wallet className="h-8 w-8" />, gradient: 'from-purple-500 to-indigo-600' },
  { name: 'Paytm', icon: <CreditCard className="h-8 w-8" />, gradient: 'from-blue-500 to-sky-600' },
  { name: 'Google Pay', icon: <Wallet className="h-8 w-8" />, gradient: 'from-green-500 to-teal-600' },
  { name: 'Navi Pay', icon: <CreditCard className="h-8 w-8" />, gradient: 'from-yellow-500 to-orange-600' },
  { name: 'UPI Pay', icon: <Landmark className="h-8 w-8" />, gradient: 'from-red-500 to-pink-600' },
];

const amountOptions = [200, 500, 1000, 5000, 10000, 50000, 100000];

const PaymentMethodCard = ({ name, icon, gradient, onClick }: { name: string, icon: React.ReactNode, gradient: string, onClick: () => void }) => (
    <button onClick={onClick} className={`w-full p-1 rounded-xl bg-gradient-to-br ${gradient} shadow-lg hover:shadow-xl transition-all duration-300`}>
        <div className="bg-background/80 backdrop-blur-sm rounded-lg p-4 flex justify-between items-center h-full">
             <div className="flex items-center gap-4">
                <div className={`w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br text-white ${gradient}`}>
                    {icon}
                </div>
                <span className="font-semibold text-lg text-foreground">{name}</span>
            </div>
            <ArrowRight className="h-6 w-6 text-muted-foreground" />
        </div>
    </button>
);

export default function DepositPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { updateBalance } = useBalance();
    const [step, setStep] = useState(1);
    const [selectedMethod, setSelectedMethod] = useState<string | null>(null);
    const [amount, setAmount] = useState<number | string>('');
    const [screenshot, setScreenshot] = useState<File | null>(null);
    const [utr, setUtr] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleMethodSelect = (method: string) => {
        setSelectedMethod(method);
        setStep(2);
    };

    const handleAmountSelect = (selectedAmount: number) => {
        setAmount(selectedAmount);
    };

    const proceedToPayment = () => {
        if (!amount || Number(amount) <= 0) {
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: "Please enter or select a valid amount.",
            });
            return;
        }
        setStep(3);
    };
    
    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            setScreenshot(event.target.files[0]);
        }
    };
    
    const submitPaymentProof = () => {
        if (!utr || !screenshot) {
             toast({
                variant: "destructive",
                title: "Missing Information",
                description: "Please provide both UTR number and screenshot.",
            });
            return;
        }
        
        updateBalance(prev => prev + Number(amount));

        toast({
            title: "Request Submitted",
            description: "Your deposit request has been sent for approval. Your balance will be updated shortly.",
        });
        
        router.push('/account');
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast({ title: 'Copied to clipboard' });
    }

    const renderStep = () => {
        switch (step) {
            case 1:
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Choose Payment Method</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {paymentMethods.map(method => (
                                <PaymentMethodCard 
                                    key={method.name}
                                    name={method.name}
                                    icon={method.icon}
                                    gradient={method.gradient}
                                    onClick={() => handleMethodSelect(method.name)}
                                />
                            ))}
                        </CardContent>
                    </Card>
                );
            case 2:
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Enter Amount</CardTitle>
                            <CardDescription>Select or enter the amount you wish to deposit.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-3 gap-3">
                                {amountOptions.map(opt => (
                                    <Button 
                                        key={opt} 
                                        variant={amount === opt ? "destructive" : "outline"} 
                                        onClick={() => handleAmountSelect(opt)}
                                        className={`font-bold ${amount === opt ? 'bg-destructive text-destructive-foreground' : 'bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20'}`}
                                    >
                                        ₹{opt.toLocaleString()}
                                    </Button>
                                ))}
                            </div>
                            <Input 
                                type="number" 
                                placeholder="Or enter custom amount" 
                                value={amount} 
                                onChange={e => setAmount(e.target.value)}
                                className="text-center text-lg h-12"
                            />
                            <Button onClick={proceedToPayment} className="w-full" size="lg">Proceed</Button>
                        </CardContent>
                    </Card>
                );
            case 3:
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Complete Your Payment</CardTitle>
                            <CardDescription>Scan the QR code or use the UPI ID to pay ₹{amount}.</CardDescription>
                        </CardHeader>
                        <CardContent className="flex flex-col items-center space-y-4">
                            <Image src="https://placehold.co/250x250.png" alt="QR Code" width={250} height={250} data-ai-hint="qr code" />
                            <div className="text-center">
                                <p className="text-muted-foreground">UPI ID:</p>
                                <div className="flex items-center gap-2">
                                    <p className="font-mono font-semibold text-lg">admin-upi@example.com</p>
                                    <Copy className="h-5 w-5 cursor-pointer text-muted-foreground" onClick={() => copyToClipboard('admin-upi@example.com')} />
                                </div>
                            </div>
                            <Button onClick={() => setStep(4)} className="w-full" size="lg">I have paid</Button>
                        </CardContent>
                    </Card>
                );
             case 4:
                return (
                    <Card>
                        <CardHeader>
                            <CardTitle>Submit Proof of Payment</CardTitle>
                            <CardDescription>Enter the UTR/Transaction ID and upload a screenshot of your payment.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             <Input 
                                type="text" 
                                placeholder="Enter UTR / Transaction ID" 
                                value={utr}
                                onChange={e => setUtr(e.target.value)}
                                className="h-12"
                            />
                            <div className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/50 rounded-lg p-6 space-y-2">
                                <Upload className="h-8 w-8 text-muted-foreground"/>
                                {screenshot ? (
                                    <p className="text-sm text-green-500">{screenshot.name}</p>
                                ):(
                                    <p className="text-sm text-muted-foreground">Upload payment screenshot</p>
                                )}
                                <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                                    {screenshot ? "Change File" : "Choose File"}
                                </Button>
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    accept="image/*"
                                />
                            </div>
                            <Button onClick={submitPaymentProof} className="w-full" size="lg">Submit Request</Button>
                        </CardContent>
                    </Card>
                );
            default:
                return null;
        }
    };
    
    const canGoBack = step > 1;

    return (
        <div className="bg-background text-foreground min-h-screen font-body">
            <header className="bg-destructive text-white p-4 flex items-center sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="mr-2 text-white" disabled={!canGoBack} onClick={() => setStep(prev => prev - 1)}>
                    <ChevronLeft className={`h-6 w-6 ${!canGoBack && 'opacity-50'}`} />
                </Button>
                <h1 className="text-lg font-semibold text-center flex-grow pr-8">Deposit</h1>
            </header>

            <main className="p-4">
                {renderStep()}
            </main>
        </div>
    );
}

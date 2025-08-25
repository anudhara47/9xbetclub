
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ChevronLeft, Banknote, Lock, Landmark, Pencil } from 'lucide-react';
import { useBalance } from '@/hooks/use-balance';

const bankOptions = [
  "State Bank of India",
  "HDFC Bank",
  "ICICI Bank",
  "Punjab National Bank",
  "Bank of Baroda",
  "Axis Bank",
  "Canara Bank",
  "Union Bank of India",
  "Kotak Mahindra Bank",
  "IndusInd Bank",
  "Bank of India",
  "Yes Bank",
  "IDBI Bank",
  "Central Bank of India",
  "Indian Bank",
  "Federal Bank",
  "South Indian Bank",
  "Karur Vysya Bank",
  "Bandhan Bank",
  "RBL Bank"
];

type BankDetails = {
    bankName: string;
    accountNumber: string;
    accountHolderName: string;
    ifscCode: string;
};

export default function WithdrawPage() {
    const router = useRouter();
    const { toast } = useToast();
    const { balance, updateBalance } = useBalance();
    const [savedBankDetails, setSavedBankDetails] = useState<BankDetails | null>(null);

    const [bankName, setBankName] = useState('');
    const [accountNumber, setAccountNumber] = useState('');
    const [accountHolderName, setAccountHolderName] = useState('');
    const [ifscCode, setIfscCode] = useState('');
    const [password, setPassword] = useState('');
    const [amount, setAmount] = useState('');

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedDetails = localStorage.getItem('bankDetails');
            if (storedDetails) {
                setSavedBankDetails(JSON.parse(storedDetails));
            }
        }
    }, []);

    const handleAddAccount = () => {
        if (!bankName || !accountNumber || !accountHolderName || !ifscCode) {
            toast({
                variant: "destructive",
                title: "Missing Information",
                description: "Please fill all the bank detail fields.",
            });
            return;
        }

        const newBankDetails = { bankName, accountNumber, accountHolderName, ifscCode };
        if (typeof window !== 'undefined') {
            localStorage.setItem('bankDetails', JSON.stringify(newBankDetails));
        }
        setSavedBankDetails(newBankDetails);
        toast({
            title: "Bank Account Added",
            description: "Your bank account details have been saved.",
        });
    };

    const handleWithdraw = () => {
        if (!amount || !password) {
            toast({
                variant: "destructive",
                title: "Missing Information",
                description: "Please enter amount and password to proceed.",
            });
            return;
        }

        const withdrawalAmount = Number(amount);

        if (withdrawalAmount <= 0) {
            toast({
                variant: "destructive",
                title: "Invalid Amount",
                description: "Withdrawal amount must be greater than zero.",
            });
            return;
        }
        
        if (withdrawalAmount > (balance ?? 0)) {
            toast({
                variant: "destructive",
                title: "Insufficient Balance",
                description: "You cannot withdraw more than your available balance.",
            });
            return;
        }
        
        updateBalance(prev => prev - withdrawalAmount);

        toast({
            title: "Withdrawal Request Submitted",
            description: `Your request to withdraw ₹${amount} has been submitted for processing.`,
        });

        router.push('/account');
    };
    
    const BankCard = ({ details }: { details: BankDetails }) => (
        <Card className="bg-gradient-to-br from-purple-500/80 to-indigo-600/80 text-white shadow-lg relative overflow-hidden">
            <CardContent className="p-6">
                <div className="flex justify-between items-start">
                    <div>
                        <p className="text-lg font-bold">{details.bankName}</p>
                        <p className="text-sm opacity-80">{details.accountHolderName}</p>
                    </div>
                    <Landmark className="h-8 w-8 text-white/50" />
                </div>
                <div className="mt-6 font-mono text-xl tracking-widest text-center">
                    **** **** **** {details.accountNumber.slice(-4)}
                </div>
                 <div className="mt-4 flex justify-between items-end text-xs">
                    <span>IFSC: {details.ifscCode}</span>
                    <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-white/70 hover:bg-white/20 hover:text-white" disabled>
                        <Pencil className="h-3 w-3 mr-1" />
                        Change
                    </Button>
                </div>
                 <p className="text-center text-xs text-white/60 mt-2">Contact support to change your bank details.</p>
            </CardContent>
        </Card>
    );

    return (
        <div className="bg-gray-50 dark:bg-background text-foreground min-h-screen font-body">
            <header className="bg-destructive text-white p-4 flex items-center sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="mr-2 text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold text-center flex-grow pr-8">Withdraw Funds</h1>
            </header>

            <main className="p-4 space-y-6">
                {savedBankDetails ? (
                    <>
                        <BankCard details={savedBankDetails} />
                        <Card>
                            <CardHeader>
                                <CardTitle>Complete Withdrawal</CardTitle>
                                <CardDescription>Enter amount and password to withdraw.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount</Label>
                                    <Input 
                                        id="amount"
                                        type="number" 
                                        placeholder="Enter amount to withdraw" 
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="password">Login Password</Label>
                                     <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input 
                                            id="password"
                                            type="password" 
                                            placeholder="Enter your login password" 
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            className="pl-10"
                                        />
                                    </div>
                                </div>
                                <Button onClick={handleWithdraw} className="w-full" size="lg">
                                    <Banknote className="mr-2 h-5 w-5" />
                                    Withdraw Now
                                </Button>
                            </CardContent>
                        </Card>
                    </>
                ) : (
                    <Card>
                        <CardHeader>
                            <CardTitle>Add Bank Account</CardTitle>
                            <CardDescription>Enter your bank details to withdraw funds.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="bank-name">Bank Name</Label>
                                <Select onValueChange={setBankName} value={bankName}>
                                    <SelectTrigger id="bank-name">
                                        <SelectValue placeholder="Select a bank" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {bankOptions.map((bank) => (
                                            <SelectItem key={bank} value={bank}>{bank}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="account-holder-name">Account Holder Name</Label>
                                <Input 
                                    id="account-holder-name" 
                                    placeholder="e.g. John Doe" 
                                    value={accountHolderName}
                                    onChange={(e) => setAccountHolderName(e.target.value)}
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="account-number">Account Number</Label>
                                <Input 
                                    id="account-number" 
                                    placeholder="Enter your account number" 
                                    value={accountNumber}
                                    onChange={(e) => setAccountNumber(e.target.value)}
                                />
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="ifsc-code">IFSC Code</Label>
                                <Input 
                                    id="ifsc-code" 
                                    placeholder="Enter your bank's IFSC code" 
                                    value={ifscCode}
                                    onChange={(e) => setIfscCode(e.target.value)}
                                />
                            </div>
                            <Button onClick={handleAddAccount} className="w-full" size="lg">
                                Add Account
                            </Button>
                        </CardContent>
                    </Card>
                )}
            </main>
        </div>
    );
}

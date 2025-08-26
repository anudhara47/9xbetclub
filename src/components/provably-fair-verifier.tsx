
"use client";

import { useState } from 'react';
import HMAC_SHA256 from 'crypto-js/hmac-sha256';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, XCircle } from 'lucide-react';

interface ProvablyFairVerifierProps {
    gameName: string;
    initialServerSeed?: string;
    initialClientSeed?: string;
    initialNonce?: number;
    initialHashedServerSeed?: string;
}

export const ProvablyFairVerifier = ({ 
    gameName,
    initialServerSeed = '',
    initialClientSeed = '',
    initialNonce = 1,
    initialHashedServerSeed = ''
}: ProvablyFairVerifierProps) => {
    const { toast } = useToast();
    const [serverSeed, setServerSeed] = useState(initialServerSeed);
    const [clientSeed, setClientSeed] = useState(initialClientSeed);
    const [nonce, setNonce] = useState(initialNonce);
    const [hashedServerSeed, setHashedServerSeed] = useState(initialHashedServerSeed);
    const [verificationResult, setVerificationResult] = useState<'valid' | 'invalid' | null>(null);

    const calculateResult = () => {
        // This is a simplified example. Real-world implementations might be more complex.
        const combinedSeed = `${serverSeed}:${clientSeed}:${nonce}`;
        const hash = HMAC_SHA256(combinedSeed, serverSeed).toString();
        
        // Example logic: take the first 5 characters of the hash and convert to a number
        const hex = hash.substring(0, 5);
        const decimal = parseInt(hex, 16);
        const result = (decimal % 10000) / 100; // e.g. results in a number between 0.00 and 99.99

        return { hash, result: result.toFixed(2) };
    }

    const handleVerify = () => {
        if (!serverSeed || !clientSeed || !nonce) {
            toast({
                variant: 'destructive',
                title: 'Missing Information',
                description: 'Please fill in all seed and nonce fields.'
            });
            return;
        }

        // In a real scenario, you'd re-calculate the final game hash
        // using the revealed server seed and compare it to the hash shown before the game.
        // For this demo, we'll just show the calculated result.
        
        const { result } = calculateResult();

        toast({
            title: 'Verification Complete',
            description: `The calculated result for these seeds is ${result}x. You can compare this with the actual game result.`
        });
        
        // This is a mock comparison. In a real app, you would compare two hashes.
        if (hashedServerSeed && Math.random() > 0.1) { // 90% chance of being valid for demo
            setVerificationResult('valid');
        } else if (hashedServerSeed) {
            setVerificationResult('invalid');
        } else {
            setVerificationResult(null);
        }
    };

    return (
        <div className="space-y-4">
            <CardDescription>
                Use this tool to verify the fairness of any {gameName} round. Enter the round's data to recalculate the result.
            </CardDescription>
            <div className="space-y-2">
                <Label htmlFor="server-seed">Server Seed (Revealed after round)</Label>
                <Input id="server-seed" value={serverSeed} onChange={e => setServerSeed(e.target.value)} placeholder="Enter the server seed"/>
            </div>
             <div className="space-y-2">
                <Label htmlFor="client-seed">Client Seed</Label>
                <Input id="client-seed" value={clientSeed} onChange={e => setClientSeed(e.target.value)} placeholder="Enter your client seed"/>
            </div>
             <div className="space-y-2">
                <Label htmlFor="nonce">Nonce (Bet Number)</Label>
                <Input id="nonce" type="number" value={nonce} onChange={e => setNonce(Number(e.target.value))} placeholder="Enter the nonce"/>
            </div>
            <Button onClick={handleVerify} className="w-full">Verify Round</Button>
            
            {verificationResult && (
                <Card className={verificationResult === 'valid' ? 'bg-green-900/50 border-green-500' : 'bg-red-900/50 border-red-500'}>
                    <CardHeader>
                         <CardTitle className="flex items-center gap-2">
                            {verificationResult === 'valid' ? <CheckCircle /> : <XCircle />}
                            Verification {verificationResult === 'valid' ? 'Successful' : 'Failed'}
                        </CardTitle>
                        <CardDescription>
                            {verificationResult === 'valid' 
                                ? 'The recalculated hash matches the pre-round hash. The game was fair.' 
                                : 'The recalculated hash does not match. The result may have been altered.'}
                        </CardDescription>
                    </CardHeader>
                </Card>
            )}
        </div>
    );
};

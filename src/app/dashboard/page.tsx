"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
    const router = useRouter();
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            setIsAuthenticated(true);
        } else {
            router.replace('/');
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        router.push('/');
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background p-4">
                <div className="flex flex-col space-y-3">
                    <Skeleton className="h-[125px] w-[350px] rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-[350px]" />
                        <Skeleton className="h-4 w-[300px]" />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex items-center justify-center min-h-screen bg-background p-4">
            <Card className="w-full max-w-lg shadow-lg animate-in fade-in-0 zoom-in-95 duration-500">
                <CardHeader>
                    <CardTitle className="text-2xl font-bold font-headline">Welcome to 9xbetclub</CardTitle>
                    <CardDescription>This is your protected dashboard.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>You have successfully authenticated and can now access protected content. This simple dashboard demonstrates how routing works after a successful login.</p>
                </CardContent>
                <CardFooter>
                    <Button onClick={handleLogout} className="w-full" variant="destructive">
                        Log Out
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

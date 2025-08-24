"use client";

import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ChevronLeft, ChevronRight, Copy, Lock, Mail, Info, MessageCircle } from 'lucide-react';

const SettingsListItem = ({ leftContent, rightContent }: { leftContent: React.ReactNode, rightContent: React.ReactNode }) => (
    <div className="flex items-center justify-between p-4 bg-card/80 rounded-lg">
        <div className="flex items-center gap-3">
            {leftContent}
        </div>
        <div className="flex items-center gap-2">
            {rightContent}
        </div>
    </div>
);

const SecurityListItem = ({ icon, title, rightText }: { icon:React.ReactNode, title:string, rightText:string }) => (
     <div className="flex items-center justify-between p-4 bg-white rounded-lg mb-3 shadow-sm">
        <div className="flex items-center gap-3">
            <div className="h-8 w-8 flex items-center justify-center bg-red-100 rounded-full text-destructive">
                {icon}
            </div>
            <span className="font-medium text-sm text-gray-800">{title}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
            {rightText}
            <ChevronRight className="h-5 w-5 text-gray-400" />
        </div>
    </div>
)

export default function SettingsPage() {
    const router = useRouter();

    return (
        <div className="bg-gray-100 text-gray-800 min-h-screen font-sans">
            <header className="bg-destructive text-white p-4 flex items-center sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="mr-2 text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold">Settings Center</h1>
            </header>

            <main className="p-4 space-y-6">
                <Card className="bg-white overflow-hidden shadow-sm">
                    <CardContent className="p-0">
                        <div className="flex items-center justify-between p-4">
                             <div className="flex items-center gap-4">
                                <Image
                                    src="https://placehold.co/80x80.png"
                                    alt="User Avatar"
                                    width={64}
                                    height={64}
                                    className="rounded-full"
                                    data-ai-hint="woman smoking"
                                />
                                 <span className="font-semibold text-lg">DEVIL47K</span>
                             </div>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                Change avatar
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                        <div className="border-t border-gray-200 p-4 flex items-center justify-between">
                            <span className="text-gray-600">Nickname</span>
                            <div className="flex items-center gap-2 text-sm">
                                <span>DEVIL47K</span>
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                            </div>
                        </div>
                         <div className="border-t border-gray-200 p-4 flex items-center justify-between">
                            <span className="text-gray-600">UID</span>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span>927417</span>
                                <Copy className="h-4 w-4 cursor-pointer text-gray-400" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div>
                    <h2 className="text-sm font-semibold text-gray-500 mb-2 flex items-center">
                        <span className="inline-block w-1 h-4 bg-destructive mr-2"></span>
                        Security information
                    </h2>
                     <div className="space-y-1">
                        <SecurityListItem icon={<Lock size={20} />} title="Login password" rightText="Edit" />
                        <SecurityListItem icon={<Mail size={20} />} title="Bind mailbox" rightText="to bind" />
                        <SecurityListItem icon={<Info size={20} />} title="Updated version" rightText="1.0.9" />
                    </div>
                </div>

                <div className="fixed bottom-10 right-4 z-20">
                    <Button variant="destructive" size="icon" className="rounded-full h-14 w-14 shadow-lg bg-red-500 hover:bg-red-600">
                         <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>
                    </Button>
                </div>

            </main>
        </div>
    );
}

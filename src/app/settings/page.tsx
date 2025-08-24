
"use client";

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
    DialogClose
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from "@/hooks/use-toast";
import { ChevronLeft, ChevronRight, Copy, Lock, Mail, Info, MessageCircle, Upload } from 'lucide-react';

const SettingsListItem = ({ leftContent, rightContent, onRightClick }: { leftContent: React.ReactNode, rightContent: React.ReactNode, onRightClick?: () => void }) => (
    <button onClick={onRightClick} className="w-full flex items-center justify-between p-4 bg-card/80 rounded-lg shadow-md hover:bg-card/90 transition-colors duration-200">
        <div className="flex items-center gap-3">
            {leftContent}
        </div>
        <div className="flex items-center gap-2">
            {rightContent}
        </div>
    </button>
);

const SecurityListItem = ({ icon, title, rightText, onRightClick }: { icon:React.ReactNode, title:string, rightText:string, onRightClick?: () => void }) => (
     <button onClick={onRightClick} className="w-full p-1 rounded-xl bg-gradient-to-br from-purple-500/80 to-indigo-600/80 shadow-lg hover:shadow-xl transition-all duration-300">
        <div className="bg-card/80 backdrop-blur-sm rounded-lg p-4 flex justify-between items-center h-full">
            <div className="flex items-center gap-3">
                <div className="h-8 w-8 flex items-center justify-center bg-destructive/20 rounded-full text-destructive">
                    {icon}
                </div>
                <span className="font-semibold text-sm text-foreground">{title}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                {rightText}
                <ChevronRight className="h-5 w-5" />
            </div>
        </div>
    </button>
)

export default function SettingsPage() {
    const router = useRouter();
    const { toast } = useToast();
    const [nickname, setNickname] = useState("DEVIL47K");
    const [tempNickname, setTempNickname] = useState("");
    const [avatarUrl, setAvatarUrl] = useState("https://placehold.co/80x80.png");
    const [previewAvatarUrl, setPreviewAvatarUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            const storedNickname = localStorage.getItem('nickname');
            const storedAvatar = localStorage.getItem('avatarUrl');
            if (storedNickname) {
                setNickname(storedNickname);
                setTempNickname(storedNickname);
            }
            if (storedAvatar) {
                setAvatarUrl(storedAvatar);
            }
        }
    }, []);

    const handleCopyUID = () => {
        navigator.clipboard.writeText("927417");
        toast({
            title: "Copied to clipboard",
            description: "Your UID has been copied successfully.",
        });
    };
    
    const handleNicknameChange = () => {
        setNickname(tempNickname);
        if (typeof window !== 'undefined') {
            localStorage.setItem('nickname', tempNickname);
        }
        toast({
            title: "Success",
            description: "Your nickname has been updated.",
        });
    };
    
    const handleAvatarFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewAvatarUrl(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleSaveAvatar = () => {
        if (previewAvatarUrl) {
            setAvatarUrl(previewAvatarUrl);
            if (typeof window !== 'undefined') {
                localStorage.setItem('avatarUrl', previewAvatarUrl);
            }
            toast({
                title: "Avatar updated",
                description: "Your new avatar has been saved.",
            });
        }
    };

    return (
        <div className="bg-background text-foreground min-h-screen font-body">
            <header className="bg-destructive text-white p-4 flex items-center sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="mr-2 text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold">Settings Center</h1>
            </header>

            <main className="p-4 space-y-6">
                <Card className="bg-card/80 overflow-hidden shadow-lg border-primary/20">
                    <CardContent className="p-0">
                        <div className="flex items-center justify-between p-4">
                             <div className="flex items-center gap-4">
                                <Image
                                    src={avatarUrl}
                                    alt="User Avatar"
                                    width={64}
                                    height={64}
                                    className="rounded-full object-cover aspect-square border-2 border-primary/50"
                                    data-ai-hint="woman smoking"
                                />
                                 <span className="font-semibold text-lg">{nickname}</span>
                             </div>
                             <Dialog onOpenChange={(open) => !open && setPreviewAvatarUrl(null)}>
                                <DialogTrigger asChild>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer hover:text-primary transition-colors">
                                        Change avatar
                                        <ChevronRight className="h-5 w-5" />
                                    </div>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Change Avatar</DialogTitle>
                                        <DialogDescription>
                                           Select a new image from your device to update your avatar.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="py-4 flex flex-col items-center justify-center gap-4">
                                        <Image
                                          src={previewAvatarUrl || avatarUrl}
                                          alt="Avatar preview"
                                          width={128}
                                          height={128}
                                          className="rounded-full object-cover aspect-square"
                                        />
                                        <Input
                                            id="avatar-upload"
                                            type="file"
                                            accept="image/*"
                                            onChange={handleAvatarFileSelect}
                                            className="hidden"
                                            ref={fileInputRef}
                                        />
                                        <Button variant="outline" onClick={() => fileInputRef.current?.click()}>
                                            <Upload className="mr-2 h-4 w-4" />
                                            Upload Image
                                        </Button>
                                    </div>
                                     <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="button" variant="secondary">Cancel</Button>
                                        </DialogClose>
                                        <DialogClose asChild>
                                            <Button type="submit" onClick={handleSaveAvatar} disabled={!previewAvatarUrl}>Save changes</Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                        <div className="border-t border-border/50 p-4 flex items-center justify-between">
                            <span className="text-muted-foreground">Nickname</span>
                             <Dialog>
                                <DialogTrigger asChild>
                                    <div className="flex items-center gap-2 text-sm cursor-pointer hover:text-primary transition-colors">
                                        <span className="text-foreground">{nickname}</span>
                                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                                    </div>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Edit Nickname</DialogTitle>
                                        <DialogDescription>
                                            Enter your new nickname below.
                                        </DialogDescription>
                                    </DialogHeader>
                                    <div className="grid gap-4 py-4">
                                        <div className="grid grid-cols-4 items-center gap-4">
                                            <Label htmlFor="nickname" className="text-right">
                                                Nickname
                                            </Label>
                                            <Input id="nickname" value={tempNickname} onChange={(e) => setTempNickname(e.target.value)} className="col-span-3" />
                                        </div>
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button type="submit" onClick={handleNicknameChange}>Save changes</Button>
                                        </DialogClose>
                                    </DialogFooter>
                                </DialogContent>
                            </Dialog>
                        </div>
                         <div className="border-t border-border/50 p-4 flex items-center justify-between">
                            <span className="text-muted-foreground">UID</span>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer" onClick={handleCopyUID}>
                                <span className="text-foreground">927417</span>
                                <Copy className="h-4 w-4" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div>
                    <h2 className="text-base font-semibold text-foreground mb-3 flex items-center">
                        Security information
                    </h2>
                     <div className="space-y-3">
                        <Dialog>
                            <DialogTrigger asChild>
                                <div>
                                    <SecurityListItem icon={<Lock size={18} />} title="Login password" rightText="Edit" />
                                </div>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Change Password</DialogTitle>
                                    <DialogDescription>
                                        Please enter your old and new passwords.
                                    </DialogDescription>
                                </DialogHeader>
                                <div className="grid gap-4 py-4">
                                     <Input type="password" placeholder="Old Password" />
                                     <Input type="password" placeholder="New Password" />
                                     <Input type="password" placeholder="Confirm New Password" />
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="submit" onClick={() => toast({title: "Success", description: "Password updated successfully."})}>Save changes</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <Dialog>
                            <DialogTrigger asChild>
                                <div>
                                    <SecurityListItem icon={<Mail size={18} />} title="Bind mailbox" rightText="to bind" />
                                </div>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Bind Mailbox</DialogTitle>
                                    <DialogDescription>
                                        Enter your email address to bind it to your account.
                                    </DialogDescription>
                                </DialogHeader>
                                 <div className="grid gap-4 py-4">
                                     <Input type="email" placeholder="your@email.com" />
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button type="submit" onClick={() => toast({title: "Success", description: "Mailbox bound successfully."})}>Bind Email</Button>
                                    </DialogClose>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                        <SecurityListItem icon={<Info size={18} />} title="Updated version" rightText="1.0.9" />
                    </div>
                </div>

                <div className="fixed bottom-10 right-4 z-20">
                    <Button variant="destructive" size="icon" className="rounded-full h-14 w-14 shadow-lg bg-red-500 hover:bg-red-600">
                         <MessageCircle className="h-7 w-7" />
                    </Button>
                </div>

            </main>
        </div>
    );
}


"use client";

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChevronLeft, Bell, LogIn, ArrowDownToLine, ArrowUpFromLine } from 'lucide-react';

type Notification = {
  id: number;
  type: 'login' | 'deposit' | 'withdrawal';
  title: string;
  description: string;
  timestamp: string;
  amount?: string;
};

const notifications: Notification[] = [
  {
    id: 1,
    type: 'deposit',
    title: 'Deposit Successful',
    description: 'Your deposit of ₹500.00 has been successfully processed.',
    timestamp: '2024-07-28 10:30 AM',
    amount: '₹500.00',
  },
  {
    id: 2,
    type: 'withdrawal',
    title: 'Withdrawal Successful',
    description: 'Your withdrawal of ₹200.00 has been successfully processed.',
    timestamp: '2024-07-28 09:15 AM',
    amount: '₹200.00',
  },
  {
    id: 3,
    type: 'login',
    title: 'Successful Login',
    description: 'You successfully logged in from a new device.',
    timestamp: '2024-07-27 08:00 PM',
  },
    {
    id: 4,
    type: 'deposit',
    title: 'Deposit Successful',
    description: 'Your deposit of ₹1000.00 has been successfully processed.',
    timestamp: '2024-07-27 11:00 AM',
    amount: '₹1000.00',
  },
   {
    id: 5,
    type: 'login',
    title: 'Successful Login',
    description: 'You successfully logged in.',
    timestamp: '2024-07-26 09:00 PM',
  },
];

const NotificationIcon = ({ type }: { type: Notification['type'] }) => {
  switch (type) {
    case 'login':
      return <LogIn className="h-6 w-6 text-blue-500" />;
    case 'deposit':
      return <ArrowDownToLine className="h-6 w-6 text-green-500" />;
    case 'withdrawal':
      return <ArrowUpFromLine className="h-6 w-6 text-red-500" />;
    default:
      return <Bell className="h-6 w-6 text-gray-500" />;
  }
};


export default function NotificationsPage() {
    const router = useRouter();

    return (
        <div className="bg-gray-100 dark:bg-background text-foreground min-h-screen font-body">
            <header className="bg-destructive text-white p-4 flex items-center sticky top-0 z-10 shadow-md">
                <Button variant="ghost" size="icon" className="mr-2 text-white" onClick={() => router.back()}>
                    <ChevronLeft className="h-6 w-6" />
                </Button>
                <h1 className="text-lg font-semibold">Notifications</h1>
            </header>

            <main className="p-4 space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {notifications.length > 0 ? (
                            <div className="space-y-4">
                                {notifications.map((notification) => (
                                    <div key={notification.id} className="flex items-start gap-4 p-4 bg-card/80 rounded-lg shadow-sm">
                                        <div className="flex-shrink-0 mt-1">
                                            <NotificationIcon type={notification.type} />
                                        </div>
                                        <div className="flex-grow">
                                            <div className="flex justify-between items-center">
                                                <p className="font-semibold">{notification.title}</p>
                                                {notification.amount && <p className="font-bold text-sm text-primary">{notification.amount}</p>}
                                            </div>
                                            <p className="text-sm text-muted-foreground">{notification.description}</p>
                                            <p className="text-xs text-muted-foreground/70 mt-1">{notification.timestamp}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-12">
                                <Bell className="mx-auto h-12 w-12 text-muted-foreground" />
                                <h3 className="mt-2 text-sm font-medium text-foreground">No notifications</h3>
                                <p className="mt-1 text-sm text-muted-foreground">You have no new notifications.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}

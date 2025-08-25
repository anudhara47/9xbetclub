
"use client";

import { useState, useEffect, useCallback } from 'react';

const BALANCE_KEY = 'userBalance';
const INITIAL_BALANCE = 267.97; // Default starting balance

export const useBalance = () => {
    const [balance, setBalance] = useState<number | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const storedBalance = localStorage.getItem(BALANCE_KEY);
            if (storedBalance !== null) {
                setBalance(parseFloat(storedBalance));
            } else {
                // Initialize with default value if nothing is in storage
                setBalance(INITIAL_BALANCE);
                localStorage.setItem(BALANCE_KEY, INITIAL_BALANCE.toString());
            }
        } catch (error) {
            console.error("Failed to read balance from localStorage", error);
            setBalance(INITIAL_BALANCE);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    const updateBalance = useCallback((newBalance: number | ((prevBalance: number) => number)) => {
        setBalance(prev => {
            const currentBalance = prev ?? INITIAL_BALANCE;
            const updatedBalance = typeof newBalance === 'function' 
                ? newBalance(currentBalance) 
                : newBalance;
            
            try {
                localStorage.setItem(BALANCE_KEY, updatedBalance.toString());
            } catch (error) {
                console.error("Failed to write balance to localStorage", error);
            }
            return updatedBalance;
        });
    }, []);

    return { balance, updateBalance, isLoaded };
};

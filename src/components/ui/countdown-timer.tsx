
"use client";

import { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

interface CountdownTimerProps {
  initialSeconds: number;
  onEnd: () => void;
  isAwaitingResult: boolean;
  onTick: (secondsLeft: number) => void;
}

export const CountdownTimer = ({ initialSeconds, onEnd, isAwaitingResult, onTick }: CountdownTimerProps) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [hasMounted, setHasMounted] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
      setHasMounted(true);
  }, []);

  const startTimer = () => {
    intervalRef.current = setInterval(() => {
      setSecondsLeft((prevSeconds) => {
        if (prevSeconds <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prevSeconds - 1;
      });
    }, 1000);
  };
  
  useEffect(() => {
      onTick(secondsLeft);
  }, [secondsLeft, onTick]);

  useEffect(() => {
    if (secondsLeft === 0) {
      onEnd();
    }
  }, [secondsLeft, onEnd]);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    setSecondsLeft(initialSeconds);
    if (!isAwaitingResult && hasMounted) {
      startTimer();
    }
  }, [initialSeconds, isAwaitingResult, hasMounted]);


  if (!hasMounted) {
    return (
         <div className="flex items-center justify-center h-9 text-yellow-400">
             <Loader2 className="h-6 w-6 animate-spin mr-2"/>
             <span className="text-sm font-semibold">Loading...</span>
          </div>
    )
  }

  if (isAwaitingResult) {
      return (
          <div className="flex items-center justify-center h-9 text-yellow-400">
             <Loader2 className="h-6 w-6 animate-spin mr-2"/>
             <span className="text-sm font-semibold">Calculating...</span>
          </div>
      )
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  
  const formatTime = (time: number) => time.toString().padStart(2, '0');

  return (
    <div className="flex items-center gap-1 text-2xl font-bold font-mono h-9">
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(minutes).charAt(0)}</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(minutes).charAt(1)}</span>
      <span>:</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(seconds).charAt(0)}</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(seconds).charAt(1)}</span>
    </div>
  );
};

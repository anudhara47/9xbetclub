
"use client";

import { useState, useEffect, useRef } from 'react';

interface CountdownTimerProps {
  initialSeconds: number;
  onEnd: () => void;
  isAwaitingResult: boolean;
}

export const CountdownTimer = ({ initialSeconds, onEnd, isAwaitingResult }: CountdownTimerProps) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Reset the timer when the key changes (new round starts)
    // or when we are no longer awaiting a result.
    if (!isAwaitingResult) {
      setSecondsLeft(initialSeconds);
    }
  }, [initialSeconds, isAwaitingResult]);

  useEffect(() => {
    if (isAwaitingResult || secondsLeft <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      if (secondsLeft <= 0 && !isAwaitingResult) {
        onEnd();
      }
      return;
    }

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prevSeconds) => prevSeconds - 1);
    }, 1000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [secondsLeft, onEnd, isAwaitingResult]);


  const displayTime = isAwaitingResult ? 0 : secondsLeft;
  const minutes = Math.floor(displayTime / 60);
  const seconds = displayTime % 60;
  
  const formatTime = (time: number) => time.toString().padStart(2, '0');

  return (
    <div className="flex items-center gap-1 text-2xl font-bold font-mono">
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(minutes).charAt(0)}</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(minutes).charAt(1)}</span>
      <span>:</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(seconds).charAt(0)}</span>
      <span className="bg-white/20 text-white px-2 py-1 rounded-md">{formatTime(seconds).charAt(1)}</span>
    </div>
  );
};

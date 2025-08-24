
"use client";

import { useState, useEffect } from 'react';

interface CountdownTimerProps {
  initialSeconds: number;
  onEnd: () => void;
}

export const CountdownTimer = ({ initialSeconds, onEnd }: CountdownTimerProps) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    if (secondsLeft <= 0) {
      onEnd();
      setSecondsLeft(initialSeconds);
      return;
    }

    const intervalId = setInterval(() => {
      setSecondsLeft(secondsLeft - 1);
    }, 1000);

    return () => clearInterval(intervalId);
  }, [secondsLeft, onEnd, initialSeconds]);

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  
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

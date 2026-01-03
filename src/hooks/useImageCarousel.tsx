import { useState, useEffect,useRef } from 'react';

export default function useImageCarousel(length: number, auto = false, intervalTime = 5000) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!auto) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % length);
    }, intervalTime);

    return () => clearInterval(interval);
  }, [auto, length, intervalTime]);

  const goToNext = () => setIndex((prev) => (prev + 1) % length);
  const goToPrev = () => setIndex((prev) => (prev - 1 + length) % length);
  const goToIndex = (i: number) => setIndex(i % length);

  return { index, goToNext, goToPrev, goToIndex };
}

"use client";

import { useEffect, useState, type ReactNode } from "react";
import HomePageCarousel from "@/src/components/home-carousel";

// Show the page anyway after this long (ms), so a slow or broken photo never leaves it blank.
const REVEAL_TIMEOUT = 4000;

// Keeps the home page hidden until the first carousel slide's photos have loaded, then fades it in.
export default function HomePageContent({
  slides,
  alt,
  children,
}: {
  slides: CarouselSlide[];
  alt: string;
  children: ReactNode;
}) {
  const firstSlideImageCount = slides[0]?.images.length ?? 0;
  const [loadedCount, setLoadedCount] = useState(0);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), REVEAL_TIMEOUT);
    return () => clearTimeout(timer);
  }, []);

  const ready = timedOut || loadedCount >= firstSlideImageCount;

  return (
    <div className={`fade ${ready ? "show" : ""}`}>
      {slides.length > 0 && (
        <HomePageCarousel
          slides={slides}
          alt={alt}
          onFirstSlideImageLoad={() => setLoadedCount((count) => count + 1)}
        />
      )}
      {children}
    </div>
  );
}

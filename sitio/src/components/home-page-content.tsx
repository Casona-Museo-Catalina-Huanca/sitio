"use client";

import { useEffect, useState } from "react";
import PhotoCarousel from "@/src/components/photo-carousel";

// Show the page anyway after this long (ms), so a slow or broken photo never leaves it blank.
const REVEAL_TIMEOUT = 4000;

// Keeps the home page hidden until the first slide's photos have loaded.
export default function HomePageContent({
  slides,
  alt,
  children,
}: HomePageContentProps) {
  const [firstSlideLoaded, setFirstSlideLoaded] = useState(slides.length === 0);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setTimedOut(true), REVEAL_TIMEOUT);
    return () => clearTimeout(timer);
  }, []);

  const ready = timedOut || firstSlideLoaded;

  return (
    <div className={`fade ${ready ? "show" : ""}`}>
      {slides.length > 0 && (
        <PhotoCarousel
          slides={slides}
          alt={alt}
          onFirstSlideLoad={() => setFirstSlideLoaded(true)}
        />
      )}
      {children}
    </div>
  );
}

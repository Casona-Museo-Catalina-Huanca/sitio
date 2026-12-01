"use client";

import { useRef, useSyncExternalStore } from "react";
// Loads photos straight from Sanity's image CDN at each screen size, skipping the Worker's image resizing.
import { Image } from "next-sanity/image";
import Carousel from "react-bootstrap/Carousel";

// Below Bootstrap's md breakpoint.
const PHONE_QUERY = "(max-width: 767.98px)";

function subscribeToPhoneQuery(onChange: () => void) {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// The server renders the side-by-side layout, so phones switch to one photo per slide right after hydration.
function useIsPhone() {
  return useSyncExternalStore(
    subscribeToPhoneQuery,
    () => window.matchMedia(PHONE_QUERY).matches,
    () => false,
  );
}

export default function PhotoCarousel({
  slides,
  alt,
  onFirstSlideLoad,
}: PhotoCarouselProps) {
  const isPhone = useIsPhone();
  const shownSlides = isPhone
    ? slides.flatMap(({ images, caption }) =>
        images.map((image) => ({ key: image.key, images: [image], caption })),
      )
    : slides;

  // Keys of loaded photos, kept across layout switches since a remounted photo may not fire onLoad again.
  const loadedKeys = useRef(new Set<string>());
  const firstSlideReported = useRef(false);
  const handleLoad = (key: string) => {
    loadedKeys.current.add(key);
    if (
      !firstSlideReported.current &&
      shownSlides[0].images.every((image) => loadedKeys.current.has(image.key))
    ) {
      firstSlideReported.current = true;
      onFirstSlideLoad?.();
    }
  };

  return (
    <Carousel key={isPhone ? "phone" : "wide"}>
      {shownSlides.map(({ key, images, caption }, slideIndex) => (
        <Carousel.Item key={key}>
          <div className="d-flex w-100" style={{ height: "370px" }}>
            {images.map(({ key, src, position, blurDataURL }) => (
              <div key={key} className="position-relative flex-fill h-100">
                <Image
                  src={src}
                  alt={caption ?? alt}
                  fill
                  sizes={`${Math.round(100 / images.length)}vw`}
                  className="object-fit-cover"
                  style={{ objectPosition: position }}
                  // Load every slide up front so photos are ready before the carousel rotates to them;
                  // only the first slide jumps the queue.
                  loading="eager"
                  fetchPriority={slideIndex === 0 ? "high" : "auto"}
                  placeholder={blurDataURL ? "blur" : "empty"}
                  blurDataURL={blurDataURL}
                  onLoad={slideIndex === 0 ? () => handleLoad(key) : undefined}
                />
              </div>
            ))}
          </div>
          {caption && (
            <Carousel.Caption>
              <div className="d-inline-block bg-dark bg-opacity-75 text-light px-3 py-2 rounded">
                {caption}
              </div>
            </Carousel.Caption>
          )}
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

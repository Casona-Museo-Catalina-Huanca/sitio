"use client";

// Loads photos straight from Sanity's image CDN at each screen size, skipping the Worker's image resizing.
import { Image } from "next-sanity/image";
import Carousel from "react-bootstrap/Carousel";

// Slides come from a page document's "carousel" field in Sanity (home and recursos pages).
// Each slide shows its images side by side, splitting the width evenly.
export default function PhotoCarousel({
  slides,
  alt,
  onFirstSlideImageLoad,
}: {
  slides: CarouselSlide[];
  alt: string;
  // Called once for each photo on the first slide when it finishes loading.
  onFirstSlideImageLoad?: () => void;
}) {
  return (
    <Carousel>
      {slides.map(({ key, images, caption }, slideIndex) => (
        <Carousel.Item key={key}>
          <div className="d-flex w-100" style={{ height: "350px" }}>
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
                  onLoad={slideIndex === 0 ? onFirstSlideImageLoad : undefined}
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

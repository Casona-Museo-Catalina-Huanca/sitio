"use client";

import Image from "next/image";
import Carousel from "react-bootstrap/Carousel";

// Slides come from the "Página de inicio" document in Sanity (see the home page).
// Each slide shows its images side by side, splitting the width evenly.
export default function HomePageCarousel({ slides, alt }: { slides: CarouselSlide[]; alt: string }) {
  return (
    <Carousel>
      {slides.map(({ key, images, caption }, slideIndex) => (
        <Carousel.Item key={key}>
          <div className="d-flex w-100" style={{ height: "350px" }}>
            {images.map(({ key, src, position }) => (
              <div key={key} className="position-relative flex-fill h-100">
                <Image
                  src={src}
                  alt={caption ?? alt}
                  fill
                  sizes={`${Math.round(100 / images.length)}vw`}
                  className="object-fit-cover"
                  style={{ objectPosition: position }}
                  priority={slideIndex === 0}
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

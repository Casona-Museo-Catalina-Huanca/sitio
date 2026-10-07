"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import Carousel from "react-bootstrap/Carousel";

// Sample images — replace with real carousel images (or Sanity content) later.
// Each slide has a list of images shown side by side, splitting the width evenly.
// `position` sets which part of the photo stays visible when it's cropped
// (CSS object-position: horizontal then vertical, e.g. "center top" or "center 30%").
// `caption` is optional: a key under "HomePage.carouselCaptions" in the message
// files (es.json / en.json), e.g. `caption: "garden"`.
const slides: CarouselSlide[] = [
  { images: [{ src: "/images/casona-1.jpg", position: "center 30%" }] },
  { images: [
      { src: "/images/casona-2.jpg", position: "center 27%" }, 
      { src: "/images/casona-3.jpg", position: "center 85%" },
    ],
    caption: "casona", 
  },
  {
    images: [
      { src: "/images/museo-1.jpg", position: "center" },
      { src: "/images/museo-2.jpg", position: "center 40%" },
    ],
    caption: "museum",
  },
];

export default function HomePageCarousel({ alt }: { alt: string }) {
  const t = useTranslations("HomePage.carouselCaptions");

  return (
    <Carousel>
      {slides.map(({ images, caption }, slideIndex) => (
        <Carousel.Item key={slideIndex}>
          <div className="d-flex w-100" style={{ height: "350px" }}>
            {images.map(({ src, position }) => (
              <div key={src} className="position-relative flex-fill h-100">
                <Image
                  src={src}
                  alt={alt}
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
                {t(caption)}
              </div>
            </Carousel.Caption>
          )}
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

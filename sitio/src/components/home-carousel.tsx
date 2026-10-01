"use client";

import Image from "next/image";
import Carousel from "react-bootstrap/Carousel";

// Sample images — replace with real carousel images (or Sanity content) later.
// `position` sets which part of the photo stays visible when it's cropped
// (CSS object-position: horizontal then vertical, e.g. "center top" or "center 30%").
const images = [
  { src: "/images/casona-1.jpg", position: "center 30%" },
  { src: "/images/casona-2.jpg", position: "center 27%" },
  { src: "/images/casona-3.jpg", position: "center 85%" },
];

export default function HomePageCarousel({ alt }: { alt: string }) {
  return (
    <Carousel>
      {images.map(({ src, position }, index) => (
        <Carousel.Item key={index}>
          <div
            className="position-relative w-100"
            style={{ height: "450px" }}
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="100vw"
              className="object-fit-cover"
              style={{ objectPosition: position }}
              priority={index === 0}
            />
          </div>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

"use client";

import Image from "next/image";
import Carousel from "react-bootstrap/Carousel";

// Sample images — replace with real carousel images (or Sanity content) later.
const images = [
  "/images/casona-tejido.jpg",
  "/images/casona-tejido.jpg",
  "/images/casona-tejido.jpg",
];

export default function HomePageCarousel({ alt }: { alt: string }) {
  return (
    <Carousel>
      {images.map((src, index) => (
        <Carousel.Item key={index}>
          <Image
            src={src}
            alt={alt}
            width={800}
            height={600}
            className="d-block w-100 h-auto"
            priority={index === 0}
          />
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

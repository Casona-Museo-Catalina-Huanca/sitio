"use client";

import type { CSSProperties } from "react";
import { Image } from "next-sanity/image";
import Carousel from "react-bootstrap/Carousel";

// Every slide takes the tallest photo's proportions, so the box doesn't change height between slides and no photo is
// cropped. Narrower photos sit on a dark band, which keeps the white controls visible. No autoplay: in a list of boxes
// a moving photo distracts from the one being read.
export default function BoxImageCarousel({ images, alt }: BoxImageCarouselProps) {
  const aspectRatio = Math.max(...images.map((image) => image.height / image.width));

  return (
    <Carousel interval={null}>
      {images.map((image) => (
        <Carousel.Item key={image.src}>
          <div className="ratio bg-dark" style={{ "--bs-aspect-ratio": `${aspectRatio * 100}%` } as CSSProperties}>
            <Image
              src={image.src}
              alt={alt}
              fill
              sizes="(max-width: 992px) 100vw, 900px"
              placeholder={image.blurDataURL ? "blur" : "empty"}
              blurDataURL={image.blurDataURL}
              className="object-fit-contain"
            />
          </div>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

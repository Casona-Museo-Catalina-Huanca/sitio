import Image from "next/image";
import { Link } from "@/src/i18n/navigation";
import AudioPlayer from "@/src/components/audio-player";
import BoxImageCarousel from "@/src/components/box-image-carousel";

// Don't pass href with audioUrl or more than one image: a button can't sit inside a link.
export default function ImageTextBox({ title, description, images = [], href, audioUrl }: ImageTextBoxProps) {
  const box = (
    <div className="bg-white text-dark">
      {images.length > 1 ? (
        <BoxImageCarousel images={images} alt={title} />
      ) : (
        images[0] && (
          <Image
            src={images[0].src}
            alt={title}
            width={images[0].width}
            height={images[0].height}
            sizes="(max-width: 992px) 100vw, 900px"
            placeholder={images[0].blurDataURL ? "blur" : "empty"}
            blurDataURL={images[0].blurDataURL}
            className="d-block w-100 h-auto"
          />
        )
      )}
      <div className="p-3">
        <div className="text-uppercase mb-2">{title}</div>
        {description && <div style={{ whiteSpace: "pre-line" }}>{description}</div>}
        {audioUrl && (
          <div className="mt-3">
            <AudioPlayer src={audioUrl} label={title} />
          </div>
        )}
      </div>
    </div>
  );

  return href ? (
    <Link href={href} className="d-block text-decoration-none text-dark">
      {box}
    </Link>
  ) : (
    box
  );
}

import { Image } from "next-sanity/image";
import AudioPlayer from "@/src/components/audio-player";
import BoxImageCarousel from "@/src/components/box-image-carousel";

export default function ImageTextBox({ title, hideTitle = false, description, images = [], audioUrl }: ImageTextBoxProps) {
  const showTitle = Boolean(title) && !hideTitle;
  return (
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
      {(showTitle || description || audioUrl) && (
        <div className="p-3">
          {showTitle && <div className="text-uppercase mb-2">{title}</div>}
          {description && <div style={{ whiteSpace: "pre-line" }}>{description}</div>}
          {audioUrl && (
            <div className={showTitle || description ? "mt-3" : undefined}>
              <AudioPlayer src={audioUrl} label={title} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

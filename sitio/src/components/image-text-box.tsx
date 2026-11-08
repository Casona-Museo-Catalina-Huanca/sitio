import Image from "next/image";
import { Link } from "@/src/i18n/navigation";
import AudioPlayer from "@/src/components/audio-player";

// A white box with a photo across its full width, at its original proportions, the title and
// description below it, and an optional audio player in its own row at the bottom.
// With an href, the whole box is a link (don't pass audioUrl then: a button can't sit inside a link).
export default function ImageTextBox({ title, description, image, href, audioUrl }: ImageTextBoxProps) {
  const box = (
    <div className="bg-white text-dark">
      {image && (
        <Image
          src={image.src}
          alt={title}
          width={image.width}
          height={image.height}
          sizes="(max-width: 992px) 100vw, 900px"
          placeholder={image.blurDataURL ? "blur" : "empty"}
          blurDataURL={image.blurDataURL}
          className="d-block w-100 h-auto"
        />
      )}
      <div className="p-3">
        <div className="mb-2">{title.toLocaleUpperCase()}</div>
        {/* Keeps the line breaks typed in the Studio. */}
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

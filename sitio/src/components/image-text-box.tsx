import Image from "next/image";
import { Link } from "@/src/i18n/navigation";
import AudioPlayer from "@/src/components/audio-player";

// Don't pass both href and audioUrl: a button can't sit inside a link.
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

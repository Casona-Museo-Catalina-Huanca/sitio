// youtube.com rather than youtube-nocookie.com, whose player stayed black in some browsers.
// rel=0 keeps the suggestions after the video to the museum's own channel.
export default function YoutubeVideo({ videoId, title }: YoutubeVideoProps) {
  return (
    <div className="ratio ratio-16x9">
      <iframe
        src={`https://www.youtube.com/embed/${encodeURIComponent(videoId)}?rel=0`}
        title={title}
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="border-0"
      />
    </div>
  );
}

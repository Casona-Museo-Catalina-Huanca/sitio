"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";

// m:ss, e.g. 1:05.
function formatTime(seconds: number) {
  if (!Number.isFinite(seconds)) return "0:00";
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

// A large play/pause button on the left and a timeline across the rest of the row.
// preload="metadata" fetches only the length, so the audio itself downloads when someone presses play.
export default function AudioPlayer({ src, label }: AudioPlayerProps) {
  const t = useTranslations("AudioPlayer");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play();
    } else {
      audio.pause();
    }
  };

  const seek = (value: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = value;
    setCurrentTime(value);
  };

  return (
    <div className="d-flex align-items-center gap-3">
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
        onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
      />
      <button
        type="button"
        onClick={toggle}
        className="btn btn-dark rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 p-0"
        style={{ width: 56, height: 56 }}
        aria-label={`${playing ? t("pause") : t("play")}: ${label}`}
      >
        <i className={`bi ${playing ? "bi-pause-fill" : "bi-play-fill"} fs-2`} aria-hidden="true" />
      </button>
      <div className="flex-grow-1">
        {/* The thumb's position on the line shows how far the audio has played; dragging it jumps there. */}
        <input
          type="range"
          className="form-range d-block"
          min={0}
          max={duration || 0}
          step={0.1}
          value={currentTime}
          onChange={(event) => seek(Number(event.target.value))}
          aria-label={`${t("timeline")}: ${label}`}
          aria-valuetext={`${formatTime(currentTime)} / ${formatTime(duration)}`}
        />
        <div className="d-flex justify-content-between small">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}

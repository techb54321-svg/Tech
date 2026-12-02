"use client";
// A big, friendly play button + seek bar, built on a normal <audio> element.
import { forwardRef, useImperativeHandle, useRef, useState } from "react";

const fmt = (s: number) => (Number.isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");

export interface AudioPlayerHandle {
  play: () => void;
}

export const AudioPlayer = forwardRef<AudioPlayerHandle, { src: string; onPlayingChange?: (playing: boolean) => void }>(
  function AudioPlayer({ src, onPlayingChange }, handle) {
    const audio = useRef<HTMLAudioElement>(null);
    const [playing, setPlaying] = useState(false);
    const [time, setTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [failed, setFailed] = useState(false);

    useImperativeHandle(handle, () => ({ play: () => void audio.current?.play() }));

    const setPlay = (p: boolean) => {
      setPlaying(p);
      onPlayingChange?.(p);
    };
    const toggle = () => {
      const a = audio.current!;
      if (a.paused) a.play().catch(() => setFailed(true));
      else a.pause();
    };
    const pct = duration ? (time / duration) * 100 : 0;

    return (
      <div className="flex items-center gap-4">
        <audio
          ref={audio}
          src={src}
          preload="metadata"
          onPlay={() => setPlay(true)}
          onPause={() => setPlay(false)}
          onEnded={() => setPlay(false)}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onError={() => setFailed(true)}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-berry text-white shadow-[0_5px_0_var(--color-berry-dark)] transition active:translate-y-[3px] active:shadow-[0_2px_0_var(--color-berry-dark)] ${playing ? "" : "pulse-ring"}`}
        >
          {playing ? (
            <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden><rect x="5" y="4" width="5" height="16" rx="1.5" /><rect x="14" y="4" width="5" height="16" rx="1.5" /></svg>
          ) : (
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden className="translate-x-0.5"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" /></svg>
          )}
        </button>
        <div className="min-w-0 flex-1">
          <input
            type="range"
            className="seek"
            min={0}
            max={duration || 0}
            step={0.1}
            value={time}
            style={{ ["--pct" as string]: `${pct}%` }}
            onChange={(e) => {
              const t = Number(e.target.value);
              if (audio.current) audio.current.currentTime = t;
              setTime(t);
            }}
            aria-label="Song position"
          />
          <div className="mt-1.5 flex justify-between text-xs font-semibold tabular-nums text-ink-soft">
            <span>{fmt(time)}</span>
            <span>{failed ? "Can't play here – try Download" : fmt(duration)}</span>
          </div>
        </div>
      </div>
    );
  },
);

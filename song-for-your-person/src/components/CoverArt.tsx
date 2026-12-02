// A vinyl-record "album cover" made from the song's style colours and the name.
import { STYLE_COLOURS, STYLE_EMOJI, type MusicStyle } from "@/lib/options";

export function CoverArt({
  name,
  style,
  spinning = false,
  size = 220,
}: {
  name: string;
  style: MusicStyle;
  spinning?: boolean;
  size?: number;
}) {
  const [a, b] = STYLE_COLOURS[style] ?? STYLE_COLOURS.Pop;
  return (
    <div className="relative mx-auto" style={{ width: size, height: size }} aria-hidden>
      {/* soft glow behind the record */}
      <div className="absolute inset-3 rounded-full blur-2xl" style={{ background: `linear-gradient(135deg, ${a}, ${b})`, opacity: 0.55 }} />
      <div
        className={`animate-record relative h-full w-full rounded-full shadow-[0_12px_30px_rgba(43,29,58,0.35)] ${spinning ? "" : "paused"}`}
        style={{
          background:
            "repeating-radial-gradient(circle at center, #1f1a24 0 2px, #2b2431 2px 4px)",
        }}
      >
        {/* shine */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: "conic-gradient(from 30deg, transparent 0 20%, rgba(255,255,255,.18) 25%, transparent 32% 70%, rgba(255,255,255,.12) 75%, transparent 82%)" }}
        />
        {/* label */}
        <div
          className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full text-center text-white"
          style={{ width: size * 0.46, height: size * 0.46, background: `linear-gradient(135deg, ${a}, ${b})` }}
        >
          <span style={{ fontSize: size * 0.1 }}>{STYLE_EMOJI[style]}</span>
          <span
            className="font-display line-clamp-2 max-w-[80%] break-words font-bold leading-[1.05]"
            style={{ fontSize: Math.max(9, size * (name.length > 10 ? 0.06 : 0.075)) }}
          >
            {name}
          </span>
          <span className="absolute h-2 w-2 rounded-full bg-[#1f1a24]" style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)", marginTop: size * 0.17 }} />
        </div>
      </div>
    </div>
  );
}

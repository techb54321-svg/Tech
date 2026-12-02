import { lyricSections, type Lyrics } from "@/lib/types";

const LABEL_COLOURS: Record<string, string> = {
  Chorus: "bg-berry",
  "Final Chorus": "bg-grape",
  "Verse 1": "bg-mint",
  "Verse 2": "bg-sky",
};

export function LyricsView({ lyrics }: { lyrics: Lyrics }) {
  return (
    <div className="space-y-5">
      {lyricSections(lyrics).map((s, i) => (
        <section key={i}>
          <span className={`font-display inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-white ${LABEL_COLOURS[s.label]}`}>
            {s.label}
          </span>
          <div className="mt-2 space-y-0.5 text-[17px] leading-relaxed">
            {s.lines.map((line, j) => (
              <p key={j} className={s.label.includes("Chorus") ? "font-semibold" : ""}>
                {line}
              </p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

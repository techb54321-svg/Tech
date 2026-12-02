import { lyricSections, type Lyrics } from "@/lib/types";

const LABEL_COLOURS: Record<string, string> = {
  Chorus: "bg-berry",
  "Final Chorus": "bg-grape",
  "Verse 1": "bg-mint",
  "Verse 2": "bg-sky",
};

/**
 * Shows the song in order. With `compact`, repeated choruses are shown as a
 * small "chorus again" marker so the preview is quicker to read on a phone.
 */
export function LyricsView({ lyrics, compact = false }: { lyrics: Lyrics; compact?: boolean }) {
  return (
    <div className="space-y-6">
      {lyricSections(lyrics).map((s, i) => {
        const isChorus = s.label.includes("Chorus");
        if (compact && i === 2) {
          return (
            <p key={i} className="flex items-center gap-2 text-sm font-bold text-berry">
              <span aria-hidden>↻</span> Chorus again
            </p>
          );
        }
        if (compact && i === 4) {
          return (
            <div key={i} className="space-y-1">
              <p className="flex items-center gap-2 text-sm font-bold text-grape">
                <span aria-hidden>↻</span> Final chorus, then everyone sings:
              </p>
              <p className="font-display text-xl font-semibold text-grape">{lyrics.singalong}</p>
            </div>
          );
        }
        return (
          <section key={i} className={isChorus ? "rounded-2xl bg-berry/[0.06] p-4 -mx-1" : "px-0"}>
            <span className={`font-display inline-block rounded-full px-3 py-0.5 text-xs font-semibold uppercase tracking-wider text-white ${LABEL_COLOURS[s.label]}`}>
              {s.label}
            </span>
            <div className="mt-2.5 space-y-1 text-[17px] leading-snug">
              {s.lines.map((line, j) => {
                const singalong = s.label === "Final Chorus" && j === s.lines.length - 1;
                return (
                  <p key={j} className={singalong ? "font-display pt-1 text-xl font-semibold text-grape" : isChorus ? "font-semibold" : ""}>
                    {line}
                  </p>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

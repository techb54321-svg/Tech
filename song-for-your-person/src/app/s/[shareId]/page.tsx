import { Suspense } from "react";
import { SharedSong } from "@/components/SharedSong";

export default function SharePage({ params }: PageProps<"/s/[shareId]">) {
  return (
    <Suspense fallback={null}>
      {params.then(({ shareId }) => (
        <SharedSong shareId={shareId} />
      ))}
    </Suspense>
  );
}

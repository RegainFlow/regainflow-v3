import { Mark } from "@/components/brand/Wordmark";
import ReportAudioPlayer from "@/components/ReportAudioPlayer";

/** The player with the RegainFlow mark beside it. */
export default function ReportAudio({
  src,
  length,
  slug,
  title,
  cover,
}: {
  src: string;
  length?: string;
  slug: string;
  /** For the OS media session — what the lock screen shows. */
  title: string;
  /** The report cover, used as media session artwork. */
  cover: string;
}) {
  return (
    <ReportAudioPlayer
      src={src}
      length={length}
      slug={slug}
      title={title}
      cover={cover}
    >
      <Mark />
    </ReportAudioPlayer>
  );
}

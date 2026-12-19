"use client";

import { Play, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export default function ProjectReel({ featured = false }: { featured?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ended, setEnded] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  function show() {
    setFailed(false);
    setEnded(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <>
      {featured ? (
        <button className="rf-feature-film" type="button" aria-haspopup="dialog" onClick={show}>
          <Image src="/work/engine.webp" alt="" fill unoptimized />
          <span className="rf-film-title">
            <span className="flow-kicker">Aerospace &nbsp; / &nbsp; Inspection</span>
            <strong>Which blade did<br />they measure?</strong>
          </span>
          <span className="rf-film-play">
            <span><Play fill="currentColor" size={18} aria-hidden /></span>
            Watch film <small>00:12</small>
          </span>
        </button>
      ) : (
        <button className="flow-play" type="button" aria-haspopup="dialog" onClick={show}>
          <span><Play size={15} fill="currentColor" aria-hidden /></span>Play reel
        </button>
      )}
      <dialog className="flow-dialog flow-film" aria-label="Which blade did they measure?"
        ref={dialog} onClose={() => setOpen(false)}>
        <button type="button" className="flow-close" aria-label="Close film" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden />
        </button>
        {open && !failed && (
          <video ref={player} controls autoPlay playsInline muted
            onEnded={() => setEnded(true)} onPlay={() => setEnded(false)}
            src="/flow/inspection.mp4" poster="/work/engine.webp"
            aria-label="An engine inspection and a check of the part revision" onError={() => setFailed(true)}>
            <track default kind="subtitles" srcLang="en" label="English" src="/flow/inspection.vtt" />
          </video>
        )}
        {ended && !failed && (
          <div className="rf-film-end">
            <Link className="flow-pill flow-primary" href="/insights#lab" onClick={() => dialog.current?.close()}>
              Check the reading
            </Link>
            <button type="button" onClick={() => {
              const video = player.current;
              if (!video) return;
              video.currentTime = 0;
              video.focus();
              void video.play().catch(() => setEnded(false));
            }}>Replay</button>
          </div>
        )}
        {failed && (
          <p role="status">
            The inspection film couldn’t load.{" "}
            <Link href="/insights#lab" onClick={() => dialog.current?.close()}>Try the inspection exercise</Link>
          </p>
        )}
      </dialog>
    </>
  );
}

"use client";

import { Play, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export default function ProjectReel({ featured = false }: { featured?: boolean }) {
  const preview = useRef<HTMLVideoElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [ended, setEnded] = useState(false);
  const player = useRef<HTMLVideoElement>(null);

  function show() {
    preview.current?.pause();
    setFailed(false);
    setEnded(false);
    setOpen(true);
    dialog.current?.showModal();
  }

  return (
    <>
      {featured ? (
        <button className="rf-feature-film" type="button" aria-haspopup="dialog" onClick={show}
          onPointerEnter={event=>{
            if (event.pointerType!=="mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const clip=preview.current;
            if(!clip) return;
            clip.currentTime=0;
            void clip.play().catch(()=>{ /* The engine poster stays in place. */ });
          }}
          onPointerLeave={()=>preview.current?.pause()}>
          <Image src="/work/engine.webp" alt="" fill unoptimized />
          {/* Only the establishing shot from the earlier Kling render.
              The full edit is self-contained and never waits for this preview. */}
          <video ref={preview} className="rf-film-teaser" playsInline muted preload="none" aria-hidden="true"
            onPlaying={event=>{event.currentTarget.style.opacity="1";}}
            onPause={event=>{event.currentTarget.style.opacity="0";}}
            onTimeUpdate={event=>{if (event.currentTarget.currentTime>=3.3) event.currentTarget.pause();}}
            src="/flow/inspection.mp4#t=0,3.5"/>
          <span className="rf-film-title">
            <span className="flow-kicker">RegainFlow &nbsp; / &nbsp; Engine MRO</span>
            <strong>One shop visit.<br />One question.</strong>
          </span>
          <span className="rf-film-play">
            <span><Play fill="currentColor" size={18} aria-hidden /></span>
            Watch film <small>00:28</small>
          </span>
        </button>
      ) : (
        <button className="flow-play" type="button" aria-haspopup="dialog" onClick={show}>
          <span><Play size={15} fill="currentColor" aria-hidden /></span>Play reel
        </button>
      )}
      <dialog className="flow-dialog flow-film" aria-label="RegainFlow — One shop visit. One question."
        ref={dialog} onClose={() => setOpen(false)}>
        <button type="button" className="flow-close" aria-label="Close film" onClick={() => dialog.current?.close()}>
          <X size={20} aria-hidden />
        </button>
        {open && !failed && (
          <video ref={player} controls autoPlay playsInline
            onEnded={() => setEnded(true)} onPlay={() => setEnded(false)}
            src="/flow/shop-visit.mp4" poster="/work/engine.webp"
            aria-label="How RegainFlow links a shop visit to a blade inspection record" onError={() => setFailed(true)}>
            <track kind="captions" srcLang="en" label="English" src="/flow/inspection.vtt" />
          </video>
        )}
        {ended && !failed && (
          <div className="rf-film-end">
            <Link className="flow-pill flow-primary" href="/insights#lab" onClick={() => dialog.current?.close()}>
              Try the inspection exercise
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

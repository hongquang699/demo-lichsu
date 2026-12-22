import { useRef, useState } from 'react';
import { prefersReducedMotion, useMediaQuery } from '../history/hooks';
import { film } from './content';
import { Edge } from './Edge';
import { burst } from './Petals';
import { art } from './shared';
import { YardDeck } from './YardDeck';
import { YardSpread } from './YardSpread';

/* ---------- Cảnh 5: ngày trở về ----------
   Tiếng trống trường gọi mọi người về sân. Mặt trống là nút bấm: đánh một tiếng, sóng lan ra, ảnh tung khắp sân.
   Màn hình rộng thì ảnh rải ra để kéo thả (YardSpread), màn hình hẹp thì xếp chồng để vuốt (YardDeck). */

/** Một vòng sóng khắc gỗ: nhiều nét cong vuốt nhọn hai đầu, chỗ dài chỗ ngắn. */
const WAVE = (() => {
  const at = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
  let d = '';
  for (let a = 0, k = 1; a < 6.2; k++) {
    const len = 0.16 + 0.34 * Math.abs(Math.sin(k * 2.4));
    const mid = a + len / 2;
    const bow = 100 / Math.cos(len / 2);
    d += `M${at(a, 100)}Q${at(mid, bow + 2.6)} ${at(a + len, 100)}Q${at(mid, bow - 2.6)} ${at(a, 100)}Z`;
    a += len + 0.05;
  }
  return d;
})();

let audio: AudioContext | undefined;

/** Tiếng trống: thân trống là sóng sin trượt xuống trầm, dùi chạm da là một tiếng gõ ồn rất ngắn. */
function boom() {
  audio ??= new AudioContext();
  void audio.resume();
  const t = audio.currentTime;
  const body = audio.createOscillator();
  const low = audio.createGain();
  body.frequency.setValueAtTime(150, t);
  body.frequency.exponentialRampToValueAtTime(58, t + 0.16);
  low.gain.setValueAtTime(0.0001, t);
  low.gain.exponentialRampToValueAtTime(0.5, t + 0.006);
  low.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
  body.connect(low).connect(audio.destination);
  body.start(t);
  body.stop(t + 1.15);

  const noise = audio.createBufferSource();
  noise.buffer = audio.createBuffer(1, audio.sampleRate * 0.05, audio.sampleRate);
  const data = noise.buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 2;
  const skin = audio.createBiquadFilter();
  skin.type = 'lowpass';
  skin.frequency.value = 900;
  const tap = audio.createGain();
  tap.gain.value = 0.35;
  noise.connect(skin).connect(tap).connect(audio.destination);
  noise.start(t);
}

export function Yard() {
  const [beat, setBeat] = useState(0);
  const artRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLButtonElement>(null);
  const narrow = useMediaQuery('(max-width: 800px), (max-aspect-ratio: 1/1)');
  const photos = film[2];

  const hit = () => {
    boom();
    setBeat((b) => b + 1);
    const head = headRef.current;
    if (!head || prefersReducedMotion()) return;
    const r = head.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 30, 1.7);
    head.animate(
      [1, 0.9, 1.06, 0.97, 1.015, 1].map((s) => ({ transform: `scale(${s})` })),
      { duration: 620, easing: 'ease-out' },
    );
    artRef.current?.animate(
      [0, 5, -3, 2, 0].map((y) => ({ transform: `translateY(${y}px)` })),
      { duration: 380 },
    );
    artRef.current?.querySelectorAll('.yd__wave').forEach((w, i) =>
      w.animate(
        [
          { transform: 'scale(0.9)', opacity: 1 },
          { transform: 'scale(2.1)', opacity: 1, offset: 0.7 },
          { transform: 'scale(2.6)', opacity: 0 },
        ],
        { duration: 1300, delay: i * 170, easing: 'cubic-bezier(0.2, 0.7, 0.4, 1)' },
      ),
    );
  };

  return (
    <section id="ap-ve" className="yd">
      <Edge color="var(--ap-son)" />
      <div className="yd__ground" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
      </div>
      <div ref={artRef} className="yd__art">
        <img src={art('trong-truong.webp')} alt="Trống trường treo dưới tán phượng" width={1000} height={750} loading="lazy" decoding="async" />
        {[0, 1, 2].map((i) => (
          <svg key={i} className="yd__wave" viewBox="-104 -104 208 208" preserveAspectRatio="none" aria-hidden="true">
            <path d={WAVE} />
          </svg>
        ))}
        <button ref={headRef} type="button" className="yd__head" onClick={hit}>
          <span>Đánh trống</span>
        </button>
      </div>
      <div className="yd__bough" aria-hidden="true" />
      <h2 className="yd__title">
        Ngày <br />
        trở về
      </h2>
      {narrow ? <YardDeck photos={photos} beat={beat} /> : <YardSpread photos={photos} beat={beat} drum={headRef} />}
    </section>
  );
}

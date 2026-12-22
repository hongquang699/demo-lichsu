import { useEffect, useRef } from 'react';
import { Chapters } from './Chapters';
import { Dawn } from './Dawn';
import { Fund } from './Fund';
import { Hero } from './Hero';
import { Lightbox } from './Lightbox';
import { Lights } from './Lights';
import { watchPace } from './pace';
import { Petals } from './Petals';
import { Roads } from './Roads';
import { Sky } from './Sky';
import { Tree } from './Tree';
import { useAutoScroll } from './useAutoScroll';
import { Yard } from './Yard';
import './after.css';

/* ---------- Trang "After Phan" ----------
   Một ngày trở về trường: sân phượng buổi sáng, những nẻo đường, cây phượng nở, sân trường ngày hội ngộ, đêm đèn, bầu trời sao, bình minh.
   Chữ lấy từ after-phan.json, ảnh trong db/after-phan.db, xem content.ts. */

export function AfterPhan() {
  const [auto, setAuto] = useAutoScroll();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => watchPace(ref.current!), []);
  return (
    <div ref={ref} className="ap">
      <Hero />
      <Roads />
      <Tree />
      <Fund />
      <Yard />
      <Lights />
      <Sky />
      <Dawn />
      <Chapters auto={auto} setAuto={setAuto} />
      <Petals />
      <Lightbox />
    </div>
  );
}

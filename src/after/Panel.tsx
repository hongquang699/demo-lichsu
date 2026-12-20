import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import { useInView } from '../history/hooks';

const GRAVITY = 0.8; // phần chiều dài tờ giấy mỗi giây²: thả từ đỉnh thì rơi khoảng 1,6 giây
const BOUNCE = 0.28; // chạm đáy giữ lại bấy nhiêu tốc độ
const LIFT_MS = 800; // bấm một cái: cuốn lên mất bấy nhiêu lâu

interface PanelProps {
  line: string;
  side: 'left' | 'right';
  onGrab: () => void;
}

/** Một vế câu đối trên cuộn thư: mỗi chữ một dòng. Lần đầu tự thả xuống (gate.css); sau đó kéo trục dưới lên
    thì giấy cuộn theo tay, buông ra thì rơi, bấm thì tự cuốn lên rồi thả. Trình đọc màn hình đọc cả câu liền. */
export function Panel({ line, side, onGrab }: PanelProps) {
  const [ref, seen] = useInView<HTMLParagraphElement>(0.5); // thấy được nửa cuộn mới thả, kẻo rơi xong trước khi người xem tới
  const [held, setHeld] = useState(false); // đã có người cầm vào: từ đây JS điều khiển thay cho CSS
  const boardRef = useRef<HTMLSpanElement>(null);
  const rollRef = useRef<HTMLSpanElement>(null);
  const rolled = useRef(0); // phần giấy đang cuộn: 0 là mở hết, 1 là cuộn hết
  const raf = useRef(0);
  const drag = useRef<{ y: number; from: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const set = (v: number, rolling: boolean) => {
    rolled.current = Math.min(0.97, Math.max(0, v));
    const board = boardRef.current;
    board?.style.setProperty('--rolled', String(rolled.current));
    board?.style.setProperty('--spin', rolling ? '0.55' : '0');
  };

  const take = () => {
    cancelAnimationFrame(raf.current);
    const roll = rollRef.current;
    if (!held && roll) set(-new DOMMatrix(getComputedStyle(roll).transform).f / roll.offsetHeight, false); // nối tiếp từ chỗ CSS đang thả dở
    setHeld(true);
    onGrab();
  };

  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  const fall = () => {
    if (still()) return set(0, false);
    let last = performance.now();
    let speed = 0;
    let landed = rolled.current < 0.05; // nhấc chưa đáng kể thì không lắc
    const step = (now: number) => {
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      speed += GRAVITY * dt;
      const next = rolled.current - speed * dt;
      if (next > 0) set(next, true);
      else {
        set(0, false);
        if (!landed)
          boardRef.current?.animate(
            [0, 0.9, -0.6, 0.3, 0].map((deg) => ({ transform: `rotate(${deg}deg)` })),
            { duration: 2400, easing: 'ease-in-out' },
          );
        landed = true;
        speed *= -BOUNCE;
        if (speed > -0.05) return;
      }
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  const liftThenFall = () => {
    if (still()) return;
    const from = rolled.current;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / LIFT_MS);
      set(from + (0.92 - from) * t * t * (3 - 2 * t), true);
      if (t < 1) raf.current = requestAnimationFrame(step);
      else fall();
    };
    raf.current = requestAnimationFrame(step);
  };

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    take();
    moved.current = false;
    drag.current = { y: e.pageY, from: rolled.current };
  };

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    const roll = rollRef.current;
    if (!d || !roll) return;
    if (Math.abs(e.pageY - d.y) > 5) moved.current = true;
    if (moved.current) set(d.from - (e.pageY - d.y) / roll.offsetHeight, true);
  };

  const up = () => {
    if (!drag.current) return;
    drag.current = null;
    if (moved.current) fall();
  };

  // Máy ngắt ngang thao tác thì không có click theo sau: luôn thả, kẻo cuộn treo lửng
  const cancel = () => {
    drag.current = null;
    fall();
  };

  const click = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail !== 0 && moved.current) return; // vừa kéo xong, không phải bấm
    take();
    liftThenFall();
  };

  return (
    <p ref={ref} className={`ap-panel ap-panel--${side}${held ? ' is-held' : seen ? ' is-in' : ''}`}>
      <span className="ap-sr">{line}</span>
      <span ref={boardRef} className="ap-panel__board" style={{ '--rolled': 0 } as CSSProperties}>
        {/* Khung trượt lên, tờ giấy trượt xuống đúng bằng thế: giấy đứng yên mà mép dưới khép mở, máy khỏi vẽ lại */}
        <span className="ap-panel__sheet" aria-hidden="true">
          <span className="ap-panel__paper">
            {line.split(' ').map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </span>
        </span>
        <span className="ap-panel__tassel" />
        <span className="ap-panel__tassel ap-panel__tassel--right" />
        <span ref={rollRef} className="ap-panel__roll">
          <button
            type="button"
            className="ap-panel__grip"
            aria-label="Cuốn thư lên rồi thả xuống"
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={cancel}
            onClick={click}
          />
        </span>
      </span>
    </p>
  );
}

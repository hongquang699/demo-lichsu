import { useEffect, type MouseEvent } from 'react';
import { useVisible } from '../history/hooks';
import { sections as s } from './content';
import { Paras } from './Paras';
import { burst, drift } from './Petals';
import { art } from './shared';
import { useScrollProgress } from './useScrollProgress';

/* ---------- Cảnh cuối: bình minh ----------
   Đêm tan dần theo tay cuộn: mặt trời nhô lên sau rặng cây, các quầng màu phẳng nở rộng từ chân trời cho tới khi trời sáng hẳn.
   Tranh bình minh là một tấm liền nên dùng hai bản: bản trên chỉ lấy mặt trời, bản dưới lấy đồng cỏ che chân mặt trời. */

export function Dawn() {
  const ref = useScrollProgress<HTMLElement>('pin');
  const [stageRef, on] = useVisible<HTMLDivElement>(0.2);

  useEffect(() => {
    drift(on);
    return () => drift(false);
  }, [on]);

  const shine = (e: MouseEvent) => burst(e.clientX, e.clientY, 40, 1.5);

  return (
    <footer ref={ref} id="ap-mai" className="dawn">
      <div ref={stageRef} className="dawn__stage">
        <div className="dawn__glow" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="dawn__world">
          <div className="dawn__sun" onClick={shine}>
            <img src={art('binh-minh.webp')} alt="" draggable={false} />
          </div>
          <img className="dawn__land" src={art('binh-minh.webp')} alt="Học sinh đi trên con đường về phía mặt trời mọc" />
          <div className="dawn__dark" />
        </div>
        <div className="dawn__text">
          <h2>{s.loi_ket.heading}</h2>
          <Paras text={s.loi_ket.body} />
          <p className="dawn__by">Nguyễn Thị Yến Nhi – C1K49</p>
        </div>
      </div>
    </footer>
  );
}

import { memo } from 'react';

/* ---------- Giàn dây đèn ----------
   Tính một lần theo cỡ màn hình: cột, dây võng giữa hai cột, chỗ kẹp ảnh, chỗ treo bóng. Màn hình dọc thì ảnh xếp hai tầng dây. */

const SCALE = [1, 0.84, 0.94, 1.04, 0.8]; // ảnh to nhỏ xen kẽ
const PER_SPAN = 3; // số ảnh giữa hai cột

export function plan(n: number, W: number, H: number) {
  const upright = H > W;
  const rows = upright ? 2 : 1;
  const w = upright ? Math.min(W * 0.66, H * 0.325) : Math.min(W * 0.38, H * 0.64);
  const step = w * (upright ? 1.13 : 1.12);
  const lead = upright ? W * 0.44 : W * 0.5 + w / 2;
  const span = step * PER_SPAN;
  const first = lead - step / 2; // cột đầu tiên
  const cols = Math.ceil(n / rows);
  const width = lead + (cols - 1) * step + (rows - 1) * step * 0.5 + w / 2 + W * 0.08;
  // Mỗi tầng hai dây: dây trên treo đèn, dây dưới kẹp ảnh
  const lamp = upright ? [H * 0.155, H * 0.515] : [H * 0.045];
  const line = upright ? [H * 0.215, H * 0.575] : [H * 0.165];
  const sag = upright ? H * 0.03 : H * 0.075;
  const drop = (x: number) => {
    const t = (((x - first) % span) + span) % span / span;
    return 4 * t * (1 - t);
  };

  const hooks = Array.from({ length: n }, (_, i) => {
    const row = i % rows;
    const x = lead + Math.floor(i / rows) * step + row * step * 0.5;
    return { x, y: line[row] + sag * drop(x), w: w * SCALE[i % SCALE.length], row };
  });
  const posts: number[] = [];
  for (let x = first; x < width + span; x += span) posts.push(x);

  const bulbs = lamp.flatMap((y, row) => {
    const list: { x: number; y: number; photo: number }[] = [];
    const from = lead + row * step * 0.5;
    for (let k = -4; from + (k * step) / 2 < width; k++) {
      const x = from + (k * step) / 2;
      if (x < -20 || Math.abs(x - posts[Math.round((x - first) / span)]) < 8) continue;
      const i = (k / 2) * rows + row;
      list.push({ x, y: y + sag * 0.7 * drop(x), photo: k >= 0 && k % 2 === 0 && i < n ? i : -1 });
    }
    return list;
  });

  /** Dây đi qua từng điểm treo, giữa hai điểm chùng xuống một chút. */
  const rope = (top: number, depth: number, stops: number[], slack: number) => {
    const xs = [first - span, ...stops, ...posts].filter((x) => x >= first - span).sort((a, b) => a - b);
    const at = (x: number) => (top + depth * drop(x)).toFixed(1);
    let d = `M${xs[0].toFixed(1)} ${at(xs[0])}`;
    xs.slice(1).forEach((x, i) => {
      const mid = (xs[i] + x) / 2;
      d += `Q${mid.toFixed(1)} ${(top + depth * drop(mid) + slack).toFixed(1)} ${x.toFixed(1)} ${at(x)}`;
    });
    return d;
  };
  const ropes = lamp.flatMap((y, row) => [
    rope(y, sag * 0.7, bulbs.filter((b) => Math.abs(b.y - y) <= sag).map((b) => b.x), 3),
    rope(line[row], sag, hooks.filter((h) => h.row === row).map((h) => h.x), 7),
  ]);

  return { rows, width, hooks, posts, bulbs, ropes, top: lamp[0], bulb: upright ? 30 : Math.max(34, H * 0.052) };
}
export type Rig = ReturnType<typeof plan>;

/** Số giả ngẫu nhiên cố định, để nét khắc không nhảy mỗi lần vẽ lại. */
const wob = (k: number) => {
  const s = Math.sin(k * 127.1) * 43758.5;
  return s - Math.floor(s);
};

export function Wires({ rig, height: H }: { rig: Rig; height: number }) {
  const ground = H * 0.86;
  const W = rig.width;
  // Mặt sân đêm: vũng sáng dưới mỗi bóng đèn là một chùm nét khắc ngang
  let glints = '';
  rig.bulbs.forEach((b, k) => {
    for (let j = 0; j < 7; j++) {
      const y = ground + H * (0.028 + j * 0.017);
      const half = (H * 0.13 * (1 - Math.abs(j - 2.5) / 5) * (0.55 + wob(k * 9 + j) * 0.6)) | 0;
      const x = b.x + (wob(k * 5 + j * 3) - 0.5) * H * 0.05;
      const t = 1 + wob(k + j) * 1.8;
      glints += `M${x - half} ${y}L${x} ${y - t}L${x + half} ${y}L${x} ${y + t}Z`;
    }
  });
  let turf = `M0 ${H}V${ground}`;
  for (let x = 0, k = 0; x < W; k++) {
    x += 18 + wob(k) * 60;
    turf += `L${x.toFixed(0)} ${(ground + (wob(k + 0.5) - 0.5) * H * 0.014).toFixed(1)}`;
  }
  return (
    <svg className="lt__wires" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {rig.posts.map((x, k) => (
        <g key={k} transform={`translate(${x} 0)`}>
          <path className="lt__post" d={`M-8 ${rig.top - 16} 7 ${rig.top - 13} 11 ${ground + 14} -12 ${ground + 10}Z`} />
          <path
            className="lt__grain"
            d={Array.from({ length: 22 }, (_, j) => {
              const y = rig.top + 8 + j * ((ground - rig.top) / 22);
              const gx = -6 + wob(j + k * 31) * 11;
              return `M${gx} ${y}l1.6 ${10 + wob(j) * 16}l-2.4 ${6 + wob(j + 3) * 10}Z`;
            }).join('')}
          />
        </g>
      ))}
      <path className="lt__turf" d={`${turf}V${H + 2}Z`} />
      <path className="lt__glint" d={glints} />
      {rig.ropes.map((d, k) => (
        <path key={k} className="lt__rope" d={d} />
      ))}
    </svg>
  );
}

const ray = (a: number, from: number, to: number, w: number) => {
  const p = (r: number, off: number) =>
    `${(Math.cos(a) * r - Math.sin(a) * off).toFixed(1)} ${(Math.sin(a) * r + Math.cos(a) * off).toFixed(1)}`;
  const mid = (from + to) / 2;
  return `M${p(from, 0)}L${p(mid, w)}L${p(to, 0)}L${p(mid, -w)}Z`;
};
/** Quầng sáng: hai vòng tia dài ngắn xen nhau, vuốt nhọn hai đầu như vết dao khắc. */
const RAYS = Array.from({ length: 18 }, (_, i) => ray((i / 18) * 6.283, 25, i % 2 ? 37 : 46, 1.5)).join('');
const GLARE = Array.from({ length: 26 }, (_, i) => ray(((i + 0.5) / 26) * 6.283, 50, i % 3 ? 66 : 84, 1.7)).join('');

interface BulbProps {
  x: number;
  y: number;
  size: number;
  off: boolean;
  hot: boolean;
  wait: number;
  onClick: () => void;
}

/** Bóng đèn là trò nghịch, không mang nội dung nên không chen vào thứ tự phím Tab. */
export function Bulb({ x, y, size, off, hot, wait, onClick }: BulbProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      className={`lt__bulb${off ? ' is-off' : ''}${hot ? ' is-hot' : ''}`}
      style={{ left: x, top: y, fontSize: size, transitionDelay: `${wait}ms` }}
      aria-label={off ? 'Bật bóng đèn' : 'Tắt bóng đèn'}
      onClick={onClick}
    >
      <svg viewBox="-90 -90 180 180" aria-hidden="true">
        <path className="lt__glare" d={GLARE} />
        <path className="lt__rays" d={RAYS} />
        <path className="lt__glass" d="M-7 -14C-8 -7 -15 -3 -15 6-15 15-8 20 0 20 8 20 15 15 15 6 15 -3 8 -7 7 -14Z" />
        <path className="lt__cap" d="M-7 -30 6 -31 8 -12 -8 -11Z" />
        <path className="lt__coil" d="M-4 13C-6 -1 6 -1 4 13" />
      </svg>
    </button>
  );
}

/** Dây đèn phía xa: bóng nhỏ, trôi chậm hơn dây gần. */
export const BackStrand = memo(function BackStrand({ width: W, height: H }: { width: number; height: number }) {
  const lines = [
    { y: H * -0.06, sag: H * 0.42, span: Math.max(W * 0.31, H * 0.8), from: -0.35 },
    { y: H * -0.05, sag: H * 0.27, span: Math.max(W * 0.24, H * 0.6), from: -0.1 },
  ];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
      {lines.map((l, k) => {
        const spans = [];
        for (let x = l.from * l.span; x < W; x += l.span) spans.push(x);
        return (
          <g key={k}>
            {spans.map((x) => (
              <path key={x} className="lt__thread" d={`M${x} ${l.y}Q${x + l.span / 2} ${l.y + l.sag * 2} ${x + l.span} ${l.y}`} />
            ))}
            {spans.flatMap((x) =>
              Array.from({ length: 11 }, (_, j) => {
                const t = (j + 0.5) / 11;
                return <circle key={`${x}-${j}`} cx={x + t * l.span} cy={l.y + l.sag * 4 * t * (1 - t) + 6} r={k ? 3 : 4.4} />;
              }),
            )}
          </g>
        );
      })}
    </svg>
  );
});

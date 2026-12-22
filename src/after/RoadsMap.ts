import { clamp } from './shared';

/* ---------- Bản đồ những con đường ----------
   Trang dàn ảnh và chữ trước, ở đây đo lại rồi mới vạch đường: tránh các đoạn văn, cứ gặp một tấm ảnh thì hai con đường cạnh nhau đổi chỗ, tức là cắt nhau dưới tấm ảnh ấy.
   Đường luôn đi xuống nên mỗi độ cao y chỉ có một x: tìm chỗ ngón tay chạm và chỗ người đi chỉ là tra bảng. */

export type Pt = [number, number];
export interface Box {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  photo?: number;
}
/** Miệng đường ở mép dưới tranh cổng trường: tâm x, bề ngang, độ dốc dx/dy. */
export interface Exit {
  x: number;
  wide: number;
  slope: number;
}
export interface Seg {
  road: number;
  hue: string;
  w: number;
  ends: [number, number]; // ảnh ở hai đầu đoạn, -1 là không có
  pts: Pt[];
  norm: Pt[];
  len: number[]; // chiều dài cộng dồn tới từng điểm
  free: number; // từ điểm này trở đi mới rung được
  mouth?: { face: string; sides: string };
}
export interface Pluck {
  at: number; // điểm bị gảy
  pull: number; // kéo lệch bao nhiêu px
  t0: number; // lúc buông tay, 0 là còn đang giữ
}

const STEP = 18;
const REACH = 20; // dây rung trong khoảng bấy nhiêu điểm về mỗi phía
const HUES = ['son', 'giay', 'la', 'giay'];

const n1 = (n: number) => n.toFixed(1);
/** Nối các điểm thành đường trơn. */
export const smooth = (p: Pt[]) => {
  let d = `M${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 1; i < p.length - 1; i++)
    d += `Q${n1(p[i][0])} ${n1(p[i][1])} ${n1((p[i][0] + p[i + 1][0]) / 2)} ${n1((p[i][1] + p[i + 1][1]) / 2)}`;
  const e = p[p.length - 1];
  return `${d}L${n1(e[0])} ${n1(e[1])}`;
};
/** Viền mực lệch tay một chút so với lòng đường, như bản in chồng màu không khít. */
export const inked = (s: Seg, p: Pt[]) =>
  smooth(p.map(([x, y], i) => [x + Math.sin(i * 1.7 + s.road) * 0.9 + Math.sin(i * 0.43) * 1.1, y]));
/** Vết đục dọc lòng đường. */
export const chips = (s: Seg, p: Pt[]) => {
  let d = '';
  for (let i = 4; i < p.length - 4; i += 5) {
    const side = Math.sin(i * 7.3 + s.road * 2) * s.w * 0.33;
    const [nx, ny] = s.norm[i];
    d += `M${n1(p[i][0] + nx * side)} ${n1(p[i][1] + ny * side)}l${n1(-ny * 26)} ${n1(nx * 26)}`;
  }
  return d;
};

type Way = { x: number; y: number; m?: number; photo?: number };

function trace(ways: Way[]) {
  const m = ways.map((w, i) => {
    if (w.m !== undefined) return w.m;
    const a = ways[i - 1] ?? w;
    const b = ways[i + 1] ?? w;
    return clamp((b.x - a.x) / Math.max(1, b.y - a.y), -1.8, 1.8);
  });
  const out: Pt[][] = [];
  ways.slice(1).forEach((b, i) => {
    const a = ways[i];
    const h = b.y - a.y;
    const n = Math.max(2, Math.round(h / STEP));
    const pts: Pt[] = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      pts.push([
        (2 * t3 - 3 * t2 + 1) * a.x + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * b.x + (t3 - t2) * h * m[i + 1],
        a.y + h * t,
      ]);
    }
    // Đoạn chỉ cắt ở dưới các tấm ảnh, chỗ nối không lộ ra
    if (i && a.photo === undefined) out[out.length - 1].push(...pts.slice(1));
    else out.push(pts);
  });
  return out;
}

function seg(road: number, hue: string, w: number, ends: [number, number], pts: Pt[]): Seg {
  const norm = pts.map((_, i): Pt => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  });
  let sum = 0;
  const len = pts.map((p, i) => (sum += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  return { road, hue, w, ends, pts, norm, len, free: 0 };
}

/** Từ miệng rộng trong tranh thu dần về bề ngang con đường. */
function open(s: Seg, wide: number, ink: number) {
  const n = Math.min(s.pts.length - 2, 17);
  const from = wide * Math.abs(s.norm[2][0]);
  const edge = (k: number, out: number) =>
    s.pts.slice(0, n + 1).map(([x, y], i): Pt => {
      const t = i / n;
      const half = (s.w + (from - s.w) * (1 - t * t * (3 - 2 * t))) / 2 + out;
      return [x + s.norm[i][0] * half * k, y + s.norm[i][1] * half * k];
    });
  s.mouth = {
    face: `${smooth(edge(1, 0))}L${smooth(edge(-1, 0).reverse()).slice(1)}Z`,
    sides: smooth(edge(1, ink / 2)) + smooth(edge(-1, ink / 2)),
  };
  s.free = n;
}

export function draw(W: number, H: number, w: number, exits: Exit[], blocks: Box[], foot: Pt): Seg[] {
  const N = exits.length;
  const ways = exits.map((e): Way[] => [
    { x: e.x - e.slope * 30, y: -30, m: e.slope },
    { x: e.x + e.slope * 26, y: 26, m: e.slope },
  ]);
  const lane = exits.map((_, i) => i); // lane[k]: con đường đang đi ở làn thứ k từ trái sang
  const go = (road: number, way: Way) => {
    const list = ways[road];
    if (way.y > list[list.length - 1].y + 12) list.push(way);
  };
  for (const b of [...blocks].sort((p, q) => p.y0 + p.y1 - q.y0 - q.y1)) {
    if (b.photo !== undefined) {
      const x = (b.x0 + b.x1) / 2;
      const y = (b.y0 + b.y1) / 2;
      const k = clamp(Math.round((x / W) * N) - 1, 0, N - 2);
      go(lane[k], { x, y, photo: b.photo });
      go(lane[k + 1], { x, y, photo: b.photo });
      [lane[k], lane[k + 1]] = [lane[k + 1], lane[k]];
      continue;
    }
    const gap = w * 0.4;
    const L = Math.max(0, b.x0 - gap);
    const R = Math.max(0, W - b.x1 - gap);
    const left = Math.round((N * L) / (L + R || 1));
    // Con đường trong cùng ôm sát đoạn văn, con đường ngoài cùng đi ven mép
    const share = (k: number, n: number) => {
      const q = (k + 0.5) / n;
      return Math.min(0.9, q * (0.78 + 0.5 * q));
    };
    lane.forEach((road, k) => {
      const x = k < left ? L * share(k, left) : W - R * share(N - 1 - k, N - left);
      go(road, { x, y: b.y0 - w * 0.3, m: 0 });
      go(road, { x, y: b.y1 + w * 0.3, m: 0 });
    });
  }
  // Cuối cùng mọi ngả nằm sát vai nhau thành một lối chung, đi thẳng sang cảnh sau
  lane.forEach((road, k) => {
    const x = foot[0] + (k - (N - 1) / 2) * w;
    go(road, { x, y: foot[1], m: 0 });
    go(road, { x, y: H + 40, m: 0 });
  });

  const segs = ways.flatMap((list, road) => {
    const stops = [-1, ...list.flatMap((q) => q.photo ?? []), -1];
    return trace(list).map((pts, i) => seg(road, i ? HUES[road % HUES.length] : 'giay', w, [stops[i], stops[i + 1]], pts));
  });
  segs.filter((s) => s.pts[0][1] < 0).forEach((s) => open(s, exits[s.road].wide, 5));
  return segs;
}

/** Chỗ con đường `road` đi qua ở độ cao y. */
export function place(segs: Seg[], road: number, y: number) {
  const s = segs.find((q) => q.road === road && y >= q.pts[0][1] && y <= q.pts[q.pts.length - 1][1]);
  if (!s) return null;
  const i = indexAt(s, y);
  return { x: s.pts[i][0], lean: s.norm[i][1] };
}

export const indexAt = (s: Seg, y: number) => {
  let lo = 0;
  let hi = s.pts.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (s.pts[mid][1] <= y) lo = mid;
    else hi = mid;
  }
  return lo;
};

/** Hình dạng sợi dây ở thời điểm `now`: đang giữ thì là hình tam giác nhọn ở ngón tay, buông ra thì là tổng năm hoạ âm tắt dần.
    Trả về null khi dây đã lặng. */
export function bend(s: Seg, p: Pluck, now: number): Pt[] | null {
  const lo = Math.max(s.free, p.at - REACH);
  const hi = Math.min(s.pts.length - 1, p.at + REACH);
  const L = hi - lo;
  if (L < 3) return null;
  const q = clamp((p.at - lo) / L, 0.12, 0.88);
  const t = p.t0 ? (now - p.t0) / 1000 : 0;
  if (Math.abs(p.pull) * Math.exp(-1.6 * t) < 0.5) return null;
  const amp = [1, 2, 3, 4, 5].map(
    (n) =>
      ((2 * p.pull * Math.sin(n * Math.PI * q)) / (n * n * Math.PI * Math.PI * q * (1 - q))) *
      Math.cos(n * 2 * Math.PI * 3.6 * t) *
      Math.exp(-(1.1 + n * 0.5) * t),
  );
  return s.pts.map((pt, i) => {
    if (i <= lo || i >= hi) return pt;
    const r = ((i - lo) / L) * Math.PI;
    let u = 0;
    for (let n = 1; n <= 5; n++) u += amp[n - 1] * Math.sin(n * r);
    return [pt[0] + s.norm[i][0] * u, pt[1] + s.norm[i][1] * u];
  });
}

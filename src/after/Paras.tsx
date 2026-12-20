/** Mỗi lần xuống dòng trong bảng là một đoạn văn. */
export function Paras({ text }: { text: string }) {
  return text
    .split('\n')
    .filter((p) => p.trim())
    .map((p, i) => <p key={i}>{p}</p>);
}

/** Nội dung file .db, do plugin trong vite.config.ts đọc ra. */
declare module '*.db' {
  const rows: {
    sections: { id: string; heading: string; body: string; img: string | null }[];
    links: { text: string; url: string | null }[];
    film: { roll: number; label: string; img: string }[];
    gifts: { who: string; what: string; worth: string; img: string }[];
    pages: { story: number; name: string; klass: string; text: string; img: string }[];
  };
  export default rows;
}

/** Phần SQLite có sẵn trong Node mà vite.config.ts dùng. */
declare module 'node:sqlite' {
  export class DatabaseSync {
    constructor(path: string, options?: { readOnly?: boolean });
    prepare(sql: string): { all(...args: (string | number)[]): Record<string, unknown>[] };
    close(): void;
  }
}

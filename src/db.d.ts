/* Kiểu tối thiểu cho hai thư viện có sẵn trong Node mà vite.config.ts dùng, khỏi cài @types/node. */
declare module 'node:path' {
  export function resolve(path: string): string;
}
declare module 'node:sqlite' {
  export class DatabaseSync {
    constructor(path: string, options?: { readOnly?: boolean });
    prepare(sql: string): { all(...args: string[]): unknown[] };
    close(): void;
  }
}

import { DatabaseSync } from 'node:sqlite';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const DB = 'db/after-phan.db';

interface Image {
  path: string;
  type: string;
  data: Uint8Array;
}

function query(sql: string, ...args: string[]) {
  const db = new DatabaseSync(DB, { readOnly: true });
  try {
    return db.prepare(sql).all(...args) as Image[];
  } finally {
    db.close();
  }
}

/** Ảnh trang After Phan nằm trong file .db: đưa ra thành file /anh/... và /after/... */
const afterPhanDb: Plugin = {
  name: 'after-phan-db',
  configureServer(server) {
    // Đang chạy dev mà sửa file .db thì trang tự tải lại
    const file = resolve(DB);
    server.watcher.add(file);
    server.watcher.on('change', (changed) => {
      if (resolve(changed) === file) server.ws.send({ type: 'full-reload' });
    });
    server.middlewares.use((req, res, next) => {
      const path = decodeURI((req.originalUrl ?? '').split('?')[0]);
      const [img] = /^\/(after|anh)\//.test(path) ? query('select * from images where path = ?', path) : [];
      if (!img) return next();
      res.setHeader('Content-Type', img.type);
      res.setHeader('Cache-Control', 'no-cache');
      res.end(img.data);
    });
  },
  generateBundle() {
    for (const { path, data } of query('select * from images'))
      this.emitFile({ type: 'asset', fileName: path.slice(1), source: data });
  },
};

export default defineConfig({
  plugins: [react(), afterPhanDb],
});

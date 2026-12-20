import { DatabaseSync } from 'node:sqlite';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const DB = 'db/after-phan.db';

function query(sql: string, ...args: (string | number)[]) {
  const db = new DatabaseSync(DB, { readOnly: true });
  try {
    return db.prepare(sql).all(...args);
  } finally {
    db.close();
  }
}

/** Đưa nội dung trang After Phan từ file .db vào trang: chữ thành dữ liệu, ảnh thành file /after/... */
const afterPhanDb: Plugin = {
  name: 'after-phan-db',
  load(id) {
    if (!id.endsWith('.db')) return;
    this.addWatchFile(id); // đang chạy dev mà sửa file .db thì trang tự tải lại
    const rows = {
      sections: query('select id, heading, body, img from sections'),
      links: query('select text, url from links order by pos, id'),
      film: query('select roll, label, img from film_photos order by roll, pos, id'),
      gifts: query('select who, what, worth, img from gifts order by pos, id'),
      pages: query(
        'select s.id as story, s.name, s.klass, p.text, p.img from story_pages p join stories s on s.id = p.story_id order by s.pos, s.id, p.pos, p.id',
      ),
    };
    return `export default ${JSON.stringify(rows)}`;
  },
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = decodeURI((req.originalUrl ?? '').split('?')[0]);
      const [img] = path.startsWith('/after/') ? query('select type, data from images where path = ?', path) : [];
      if (!img) return next();
      res.setHeader('Content-Type', img.type as string);
      res.setHeader('Cache-Control', 'no-cache');
      res.end(img.data);
    });
  },
  generateBundle() {
    for (const { path, data } of query('select path, data from images'))
      this.emitFile({ type: 'asset', fileName: (path as string).slice(1), source: data as Uint8Array });
  },
};

export default defineConfig({
  plugins: [react(), afterPhanDb],
});

# Dompetku

Aplikasi manajemen keuangan bulanan (React + Vite). Data tersimpan di localStorage browser.

## Menjalankan
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # hasil di folder dist/
npm run preview
```

## Deploy
- **Vercel**: push ke GitHub, Import Project, framework Vite (build `npm run build`, output `dist`).
- **Netlify**: build command `npm run build`, publish directory `dist`.
- **GitHub Pages**: ubah `base` di `vite.config.js` menjadi `'/nama-repo/'`, lalu upload isi `dist/`.

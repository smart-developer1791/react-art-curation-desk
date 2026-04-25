<div align="center">

# ✦ Curation Desk

**React artwork search and exhibition tray powered by the Art Institute of Chicago public API**

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=111111)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Vercel](https://img.shields.io/badge/Vercel-Static_Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)

</div>

---

## ✨ Highlights

- Search the Art Institute of Chicago collection from a polished React desk
- Public domain filter, result pagination, loading, empty, and error states
- IIIF image rendering from `image_id`
- Focus panel with artist, date, medium, department, and source link
- Exhibition tray with up to eight saved artworks in `localStorage`
- Tailwind CSS 4 through the official Vite plugin
- Vercel-ready static deployment

## 🛠️ Tech Stack

| Layer | Technology |
|------|------------|
| Framework | React 19 |
| Language | TypeScript 6 |
| Styling | Tailwind CSS 4 |
| Icons | lucide-react |
| Build Tool | Vite 8 |
| API | Art Institute of Chicago API |
| Hosting | Static deployment ready |

## 🗂️ Project Structure

```text
react-art-curation-desk/
|-- public/
|   `-- favicon.svg
|-- src/
|   |-- lib/
|   |   `-- artApi.ts
|   |-- App.tsx
|   |-- index.css
|   |-- main.tsx
|   `-- vite-env.d.ts
|-- LICENSE
|-- package.json
|-- vercel.json
`-- README.md
```

## 🚀 Local Development

```bash
npm install
npm run dev
```

## 🏗️ Build

```bash
npm run build
```

## 🌐 Vercel Deployment

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

## 🔌 API Note

This project uses the Art Institute of Chicago public API:

```text
https://api.artic.edu/api/v1/artworks/search
```

Images are rendered through the museum's IIIF image service using each
artwork's `image_id`.

## 📄 License

MIT License. See [LICENSE](LICENSE).

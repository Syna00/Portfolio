# Seto portfolio

Next.js portfolio. All text and data live in `src/data/portfolio.ts`.

## Run locally
    npm install
    npm run dev        # http://localhost:3000

## Deploy to Vercel
1. Create a new GitHub repository and push this folder.
2. On vercel.com choose Add New > Project, import the repository, and press Deploy.

## Update it later
Edit, check with `npm run dev`, then `git add . && git commit -m "Update" && git push`. Vercel publishes the new version.

- Text, projects and links: `src/data/portfolio.ts`
- Colours: `:root` in `app/globals.css`
- Images: `public/projects/`, photo: `public/photos/seto.webp`, CV: `public/cv/`
- Link preview image: `app/opengraph-image.png` (1200 x 630)

## Before going public
- Get Aterkia's permission for the ROV dashboard screenshot and project description.
- Check the CV in `public/cv/`.

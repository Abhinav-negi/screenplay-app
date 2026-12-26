# Screenplay

A screenwriting app that runs in your browser: write in standard screenplay format, then export the script as a PDF.

![The editor with a short scene open: the element types are listed on the left and the script page is on the right](docs/editor.png)

You think about the scene, and the app looks after the layout. Press Enter after a character's name and you are already typing their dialogue, indented where it belongs.

## Features

- **Screenplay elements**: scene heading, action, character, parenthetical, dialogue, transition, shot and general text.
- **Auto-formatting**: scene headings, character names, transitions and shots are shown and exported in capitals.
- **Keyboard-first writing**:
  - **Enter** starts the next element (after a character name comes dialogue, and so on).
  - **Tab** cycles the element type.
  - **Ctrl+1** to **Ctrl+8** picks a type directly.
- **Page count estimate** while you write.
- **PDF export**: US Letter, 12 pt Courier, with standard screenplay margins, indents and page numbers.
- **Saves in your browser**: screenplays are stored in local storage, with an auto-save every 30 seconds. There's no account and no server, so clearing your browser data also clears your scripts.
- **Projects dashboard**: create, rename and delete screenplays. Pick a format when you start: feature film, TV episode or short film.

![The dashboard with three screenplays, each showing its format, author and page estimate](docs/dashboard.png)

## Run locally

Needs Node.js 18.17 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

`npm run build` and then `npm start` run a production build.

## Built with

Next.js 14, React 18, TypeScript, Tailwind CSS, and jsPDF for the PDF export.

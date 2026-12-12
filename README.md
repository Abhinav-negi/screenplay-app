# Screenplay

A screenwriting app that runs in your browser. Write in standard screenplay format and export the script as a PDF.

## Features

- **Projects dashboard**: create, rename and delete screenplays. Pick a format when you start: feature film, TV episode or short film.
- **Screenplay elements**: scene heading, action, character, parenthetical, dialogue, transition, shot and general text.
- **Auto-formatting**: scene headings, character names, transitions and shots are shown and exported in capitals.
- **Keyboard-first writing**:
  - **Enter** starts the next element (after a character name comes dialogue, and so on).
  - **Tab** cycles the element type.
  - **Ctrl+1** to **Ctrl+8** picks a type directly.
- **Page count estimate** while you write.
- **PDF export**: US Letter, 12 pt Courier, with standard screenplay margins and indents.
- **Saves in your browser**: screenplays are stored in local storage, with an auto-save every 30 seconds. There's no account and no server.

## Run locally

Needs Node.js 18.17 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

`npm run build` and then `npm start` run a production build.

Built with Next.js 14, React 18, Tailwind CSS and jsPDF.

# Portfolio

My portfolio site, live at [nirakarjena.vercel.app](https://nirakarjena.vercel.app). Each project is a small working demo in an app window, with a case study behind it.

![The home page in the dark theme, with the projects open as app windows](docs/home.webp)

<table>
  <tr>
    <td width="50%"><img src="docs/rika.webp" alt="Rika's page, with a working version of her focus screen"><br>Each project has its own page and a demo you can try.</td>
    <td width="50%"><img src="docs/loglens.webp" alt="LogLens's page, with sample logs to search and filter"><br>The LogLens demo uses the tool's real filter rules.</td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/light.webp" alt="The home page in the light theme"><br>There's a light theme too.</td>
    <td width="50%"><img src="docs/assistant.webp" alt="The assistant answering a question about Rika"><br>A small assistant answers questions about the projects.</td>
  </tr>
</table>

## Run it

Built with Next.js, React and TypeScript. The only other runtime package is Anime.js, for the diagram on Rika's page.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # demo logic and content checks
npm run build
```

- `lib/site.ts` holds all the text: projects, case studies, skills and links.
- `components/apps.tsx` holds the demos.
- `components/Ask.tsx` is the assistant. Its answers are written by hand in `lib/knowledge.ts`, and `lib/ask.ts` picks the right one.
- `app/globals.css` holds both themes as colour variables. Dark is the default, and `components/ThemeToggle.tsx` switches and remembers.
- `lib/` also holds the logic behind the demos, most of it ported from the projects themselves.
- `public/shots` holds the project screenshots, and `shots` in `lib/site.ts` describes them.

## AI answers (optional)

The assistant works without any setup. To have Google Gemini write its answers from the same facts, put a key in `.env.local`, which git ignores, or in the host's environment settings:

```
GEMINI_API_KEY=your-key
```

`lib/ask-ai.ts` keeps the key and the rules on the server, and drops any reply that adds a name or number of its own. The written answer is shown whenever Gemini is slow, busy or over its limit. Google's free tier can't be used for visitors in the EEA, Switzerland or the UK, so on Vercel only the countries listed in that file get AI answers.

# Intoroot AI Workspace UI

A frontend-only AI assistant interface built with React, TypeScript and Tailwind CSS. It has light and dark themes, works on phones, tablets and desktops, and streams simulated answers. There is no backend, API key or database.

![The welcome screen in the dark theme](preview-dark.png)

## Run it

You need Node.js 20.19 or later, or 22.12 or later.

```bash
npm install
npm run dev
```

`npm run build` creates a static site in `dist/` that you can host anywhere.

## Make it yours

| To change | Edit |
| --- | --- |
| Product name, workspace, models, default settings | `src/config.ts` |
| Colors, both themes, accent colors | `src/index.css` |
| Logo | `src/components/ui/Logo.tsx` |
| Page title and browser tab icon | `index.html` |
| Suggested prompts | `src/data/prompts.ts` |
| Sample conversations and answers | `src/data/conversations.ts`, `src/data/replies.ts` |

## Connect a real model

Replace the body of `streamReply` in `src/lib/mockAi.ts`. It is an async generator, so call your own backend and `yield` each piece of text as it arrives. Streaming, stopping and regenerating keep working. Keep API keys on your server, never in this code.

`streamReply` receives only the latest message. To send the whole conversation or the attached files, pass them from `answer` in `src/hooks/useChat.ts`.

## Put it online

On Cloudflare Pages, use the build command `npm run build` and the output folder `dist`.

`public/_headers` sets security headers there, including a policy that allows only your own files. If your backend is on another domain, add that domain to `connect-src`. Other hosts may need the same headers in their own format.

## How it is organized

```
src/
  App.tsx          Layout and keyboard shortcuts
  config.ts        Brand, models, defaults
  hooks/           useChat (conversations), useSettings (preferences)
  lib/             Simulated AI, code highlighting, helpers
  data/            Sample content
  components/
    ui/            Buttons, dropdown, toast, logo
    sidebar/       History, search, user menu
    chat/          Welcome screen, messages, Markdown, code blocks
    composer/      Prompt input and model selector
    settings/      Settings panel
```

## Good to know

- Conversations live in memory, so a reload restores the samples. Settings are saved in the browser.
- Attached files are shown in the chat but never uploaded or read.
- The Markdown renderer and highlighter are small on purpose. Use `react-markdown` and Shiki if you need full coverage.

## Keyboard shortcuts

| Action | Windows and Linux | Mac |
| --- | --- | --- |
| New chat | Ctrl Shift O | ⌘ Shift O |
| Search chats | Ctrl K | ⌘ K |
| Toggle sidebar | Ctrl B | ⌘ B |

## License

MIT. Free for personal and commercial projects. See [LICENSE](LICENSE).

Made by [Intoroot](https://intoroot.com).

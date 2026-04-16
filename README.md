# Voidex Browser

A pitch-black, minimal web browser UI powered by Google (`?igu=1`), hostable on GitHub Pages.

## Features
- Full tab management (open, close, Ctrl+T / Ctrl+W)
- Back, forward, reload, home navigation
- Smart URL bar — detects URLs vs search queries
- Google search via `?igu=1` iframe bypass
- Bookmarks with localStorage persistence (right-click to remove)
- Collapsible sidebar
- Fullscreen mode (F11 or button)
- Quick-access tiles on the home screen
- Keyboard shortcuts

## Keyboard shortcuts
| Shortcut | Action |
|---|---|
| `Ctrl+T` | New tab |
| `Ctrl+W` | Close tab |
| `Ctrl+L` | Focus URL bar |
| `Ctrl+R` | Reload |
| `Ctrl+D` | Bookmark current page |
| `Ctrl+Tab` | Next tab |
| `Ctrl+Shift+Tab` | Previous tab |
| `Ctrl+Shift+B` | Toggle bookmarks sidebar |
| `F11` | Toggle fullscreen |

## Hosting on GitHub Pages

1. Create a new GitHub repository (e.g. `voidex`)
2. Upload these three files: `index.html`, `style.css`, `app.js`, `favicon.svg`
3. Go to **Settings → Pages**
4. Set source to **main branch / root**
5. Your browser is live at `https://yourusername.github.io/voidex/`

## Notes
- The `?igu=1` parameter tells Google to allow iframe embedding, which is what makes this work as a real browser
- Bookmarks are saved in your browser's localStorage — they persist between sessions
- Some sites (e.g. YouTube, Twitter/X) block iframe embedding regardless — this is enforced by those sites, not Google
- Works best on desktop Chrome/Edge/Firefox

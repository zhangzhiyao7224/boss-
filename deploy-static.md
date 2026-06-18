# Static Deploy Notes

This project is a plain static H5 game. Upload these files and folders to any HTTPS static host:

- `index.html`
- `styles.css`
- `game.js`
- `site.webmanifest`
- `robots.txt`
- `assets/`
- `README.md` and `TIKTOK_LAUNCH.md` are optional docs and do not need to be public.

## Recommended Hosts

- Cloudflare Pages
- Netlify
- Vercel static project
- GitHub Pages
- Any object storage or CDN that serves HTTPS

## After Deploying

1. Open the deployed URL inside TikTok's in-app browser on iOS and Android.
2. Confirm the game starts, buttons respond, result card renders, and `Copy Caption` includes the public URL.
3. Add the URL to your TikTok bio, link-in-bio page, or ad destination.
4. Record a 9:16 gameplay clip where the boss appears within the first 2 seconds.

## Optional Analytics

By default, the game sends no analytics. To enable anonymous gameplay events, edit `index.html`:

```html
window.BOSS_GAME_CONFIG = {
  analyticsEndpoint: "https://your-domain.example/events"
};
```

The current events are `game_start`, `boss_show`, `event_show`, `event_hit`, `event_miss`, and `game_end`.

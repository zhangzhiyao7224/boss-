# TikTok Launch Plan

This version is packaged as an English-first H5 game for TikTok traffic.

## Publish Flow

1. Deploy the static files to an HTTPS URL.
2. Put the URL in the TikTok profile link, a link-in-bio page, or a TikTok ad destination.
3. Post short gameplay clips that show the boss appearing in the first 2 seconds.
4. Use the in-game `Copy Caption` button after a good run to generate a score challenge caption.
5. Use the `Result Card` button to generate a vertical score image for screenshots or follow-up posts.

## Video Hooks

- POV: your boss walks in while you're slacking off.
- I tried to survive 30 seconds without getting caught.
- This tiny office game gets stressful way too fast.
- My boss appeared at the worst possible time.
- Can you beat my score in Boss Is Coming?

## Caption Templates

```text
POV: your boss walks in while you're slacking off. I scored [score] in Boss Is Coming. Can you beat me?

#BossIsComing #OfficeGame #MiniGame #TikTokChallenge
```

```text
30 seconds. One boss. Zero focus.
Play Boss Is Coming and post your score.

#MobileGame #WebGame #BossIsComing
```

## H5 Notes

- Keep the page under HTTPS before posting it publicly.
- Test in TikTok's in-app browser on iOS and Android.
- Keep the first round under 30 seconds so viewers can understand it from one clip.
- Optional analytics hooks already exist in `game.js`. Set `window.BOSS_GAME_CONFIG.analyticsEndpoint` in `index.html` to your own HTTPS endpoint to receive anonymous game events.
- If TikTok Minis access becomes available, reuse the same game loop and replace external sharing with platform-native entry points.

## Next Product Upgrades

- Add a lightweight global leaderboard.
- Generate a static OG preview image for link cards.
- Add sound effects and mute toggle.
- Add daily challenge seeds so all TikTok viewers get the same event pattern.

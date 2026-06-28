# GifProfiles (Vencord userplugin)

Override any Discord user's **avatar** and **banner** with an animated **GIF**, with no Nitro.
The change is 100% client-side: **only people running Vencord with this plugin installed
will see the GIF profile.** Stock Discord users see nothing different.

## What it does

- Right-click a user -> **Set GIF Profile** -> paste an avatar GIF URL and/or a banner GIF URL.
- Stored locally on your machine (persists across restarts).
- Optional: point `databaseUrl` (plugin settings) at a shared JSON file so anyone who
  installs this plugin and uses the same URL sees the same GIF profiles (USRBG-style).

## Requirements (important)

Userplugins ONLY work with a **from-source dev build** of Vencord. The normal installer
build you currently have (`AppData\Roaming\Vencord`) cannot load custom plugins.

You need: [Git](https://git-scm.com), [Node.js](https://nodejs.org) (LTS), and pnpm
(`npm i -g pnpm`).

## Install steps

```sh
# 1. Get the Vencord source
git clone https://github.com/Vendicated/Vencord
cd Vencord
pnpm install

# 2. Put this plugin in src/userplugins
mkdir -p src/userplugins/gifProfiles
# copy index.tsx (and this README) into src/userplugins/gifProfiles/

# 3. Build and inject into your Discord
pnpm build
pnpm inject       # pick your Discord install when prompted
```

Then fully restart Discord. In **Settings -> Vencord -> Plugins**, enable **GifProfiles**.

For live development use `pnpm build --watch` and press `Ctrl+R` in Discord to reload.

## Usage

1. Right-click any user (in chat, member list, or their profile).
2. Click **Set GIF Profile**.
3. Paste direct GIF URLs (must end in something the browser can load as an image, e.g.
   a `.gif` link or a Discord/Imgur CDN URL).
4. Save, then close and reopen the profile.

You can set a GIF profile for **yourself** too (right-click your own name).

## Shared database (optional)

Host a JSON file anywhere public (GitHub raw, a gist, etc.) shaped like `database.example.json`:

```json
{
  "216787508457734146": {
    "avatar": "https://example.com/cat.gif",
    "banner": "https://example.com/space.gif"
  }
}
```

Paste its raw URL into the plugin's **databaseUrl** setting. Everyone using this plugin
with the same URL will see those GIF profiles. Local entries always win over the database.

## Settings

- **databaseUrl** - optional shared JSON database URL.
- **nitroFirst** - if on, users who already have a real Nitro animated avatar/banner keep it.

## Notes / limitations

- This is a visual, local-only override. It does not change anything on Discord's servers.
- Patches target Discord's internal `getUserAvatarURL` and banner preview functions; if a
  Discord update changes those, the patch may need updating (this is normal for client mods).
- Set the `authors` field in `index.tsx` to your own name/ID if you like.

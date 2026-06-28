# GifProfiles

Give any Discord user an **animated GIF avatar or banner** - no Nitro needed.

This is a [Vencord](https://vencord.dev) plugin. It changes how profiles look **on your own
screen only**. Nobody on normal Discord sees anything, and it never touches Discord's servers
or your account - it's just a visual mod on your side.

> Heads up: a GIF you set is visible only to people who also run Vencord **with this plugin**.
> See ["Share GIFs with your friends"](#share-gifs-with-your-friends) to make your GIF show
> up for them too.

---

## TL;DR

1. Install Git + Node.js + pnpm.
2. Build Vencord from source with this plugin in `src/userplugins`.
3. Enable **GifProfiles** in Vencord settings.
4. Right-click a user -> **Set GIF Profile** -> paste a GIF link.

Full steps below.

---

## 1. Install the tools (one time)

You need these three. Install them, then **restart your terminal**.

| Tool | Link |
|---|---|
| Git | https://git-scm.com/download/win |
| Node.js (LTS) | https://nodejs.org |
| pnpm | run `npm install -g pnpm` after Node is installed |

> Why? The normal one-click Vencord cannot load custom plugins. You have to build Vencord
> yourself, which needs these tools. You only do this setup once.

---

## 2. Install the plugin

Open PowerShell (or any terminal) and run these in order, top to bottom:

```sh
# 1. Get Vencord
git clone https://github.com/Vendicated/Vencord
cd Vencord
pnpm install

# 2. Get this plugin (clone it straight into the userplugins folder)
mkdir -p src/userplugins
git clone https://github.com/YOUR_NAME/GifProfiles src/userplugins/gifProfile

# 3. Build it into Discord
pnpm build
pnpm inject
```

- Replace `YOUR_NAME/GifProfiles` with the actual repo link you got this from.
- **Fully quit Discord** before `pnpm inject` (right-click the tray icon near the clock -> Quit).
- When `pnpm inject` asks, pick **Discord Stable** (or whichever you use).

### Getting updates later

Because you cloned the plugin with `git`, grabbing future updates is one command:

```sh
cd Vencord/src/userplugins/gifProfile
git pull
cd ../../..
pnpm build
```
Then press `Ctrl+R` in Discord.

---

## 3. Turn it on

1. Open Discord.
2. **Settings -> Vencord** - it should say **(Dev)** next to the version. That means it worked.
3. **Settings -> Vencord -> Plugins** -> search **GifProfiles** -> toggle it **on**.

---

## 4. Use it

1. **Right-click** any user (in chat, the member list, or their profile) - including yourself.
2. Click **Set GIF Profile**.
3. Paste a GIF link in **Avatar GIF URL** and/or **Banner GIF URL**.
4. **Save**, then press `Ctrl+R` to reload.

### Where do I get a GIF link?

Use a permanent host like [Imgur](https://imgur.com) or GitHub and copy the direct image
link (it should end in `.gif`).

> Do not use `cdn.discordapp.com/attachments/...` links - those expire after about a day and
> your GIF will break.

---

## Share GIFs with your friends

Setting a GIF by right-click only shows it **to you**. To let your friends see each other's
GIFs, use a shared database that everyone subscribes to:

1. One person hosts a JSON file at a public URL (a GitHub raw link works great):

   ```json
   {
     "USER_ID_HERE": {
       "avatar": "https://i.imgur.com/myAvatar.gif",
       "banner": "https://i.imgur.com/myBanner.gif"
     },
     "ANOTHER_USER_ID": {
       "avatar": "https://i.imgur.com/friend.gif"
     }
   }
   ```

   (Get a user ID: Discord Settings -> Advanced -> turn on Developer Mode, then right-click a
   user -> Copy User ID.)

2. Everyone pastes that file's URL into the plugin setting **databaseUrl**.

Now everyone running the plugin sees the GIFs from that file. Edit the file to add/change
profiles; people see updates after a reload.

> The `databaseUrl` box wants the JSON file link, **not** a GIF link. GIF links go in the
> right-click dialog.

---

## Settings

| Setting | What it does |
|---|---|
| **databaseUrl** | Link to a shared JSON database so others' GIFs show up for you. |
| **nitroFirst** | If a user already has a real Nitro animated avatar/banner, keep it. |

---

## Troubleshooting

**Plugin doesn't appear in the list**
- Make sure the folder is at `Vencord/src/userplugins/gifProfile` and contains `index.tsx`.
- Run `pnpm build` again, then `Ctrl+R` in Discord.

**My GIF doesn't change**
- Did you enable the plugin and press `Ctrl+R`?
- Check the link is a real `.gif` that opens in a browser.
- Make sure you used the **right-click dialog**, not the `databaseUrl` box.

**It worked, then broke later**
- You probably used a Discord CDN link that expired. Re-host on Imgur/GitHub.

**Console shows "failed to load database ... not valid JSON"**
- You put a GIF link in `databaseUrl`. That box is only for a JSON database file. Clear it,
  and set GIFs via right-click instead.

---

## After editing the code

```sh
cd Vencord
pnpm build
```
Then `Ctrl+R` in Discord. You only run `pnpm inject` once (the first time).

---

## Notes

- Purely cosmetic and client-side. Does not change your real Discord profile.
- It patches Discord's internal avatar/banner functions; a future Discord update could
  require a small patch fix - normal for any client mod.
- Not affiliated with Discord. Use at your own discretion.

## License

Free to use and modify. Credit appreciated, not required.

/*
 * GifProfiles - a Vencord userplugin
 *
 * Locally override any user's avatar and/or banner with an animated GIF (no Nitro).
 * The override is purely client-side: only people running Vencord WITH this plugin
 * will see the GIF profile. Nobody on stock Discord sees anything.
 *
 * Two ways to assign a GIF profile:
 *   1. Right-click a user -> "Set GIF Profile" (stored locally on your machine).
 *   2. Point "databaseUrl" at a shared JSON file so everyone who installs this
 *      plugin AND uses the same URL sees the same GIF profiles (USRBG-style).
 */

import * as DataStore from "@api/DataStore";
import { findGroupChildrenByChildId, NavContextMenuPatchCallback } from "@api/ContextMenu";
import { definePluginSettings } from "@api/Settings";
import { Margins } from "@utils/margins";
import {
    ModalCloseButton,
    ModalContent,
    ModalFooter,
    ModalHeader,
    ModalRoot,
    ModalSize,
    openModal
} from "@utils/modal";
import definePlugin, { OptionType } from "@utils/types";
import { Button, Forms, Menu, TextInput, Toasts, useState } from "@webpack/common";

// userId -> { avatar?: gifUrl, banner?: gifUrl }
type ProfileEntry = { avatar?: string; banner?: string; };
type Database = Record<string, ProfileEntry>;

const DATA_KEY = "GifProfiles_local";

// Synchronous mirrors so the webpack patches can read them without awaiting.
let localData: Database = {};
let remoteData: Database = {};

const settings = definePluginSettings({
    databaseUrl: {
        type: OptionType.STRING,
        description:
            "Optional URL to a shared JSON database. Format: { \"123456789\": { \"avatar\": \"https://.../a.gif\", \"banner\": \"https://.../b.gif\" } }",
        default: "",
        onChange: () => { void refreshRemote(); }
    },
    nitroFirst: {
        type: OptionType.BOOLEAN,
        description: "Keep the real animated avatar/banner if the user already has Nitro one",
        default: true
    }
});

function getEntry(id?: string): ProfileEntry | undefined {
    if (!id) return undefined;
    return localData[id] ?? remoteData[id];
}

// Only allow plain http(s) image links. Blocks javascript:, data:, blob:, etc.
// from ever being injected via a (possibly untrusted) shared database.
function safeUrl(url?: string) {
    if (!url || typeof url !== "string") return undefined;
    try {
        const u = new URL(url.trim());
        return (u.protocol === "https:" || u.protocol === "http:") ? url.trim() : undefined;
    } catch {
        return undefined;
    }
}

function getCustomAvatar(id?: string) {
    return safeUrl(getEntry(id)?.avatar);
}

function getCustomBanner(id?: string) {
    return safeUrl(getEntry(id)?.banner);
}

async function refreshRemote() {
    const url = settings.store.databaseUrl?.trim();
    if (!url) {
        remoteData = {};
        return;
    }
    try {
        const res = await fetch(url, { cache: "no-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        remoteData = (json && typeof json === "object") ? json : {};
    } catch (e) {
        console.error("[GifProfiles] failed to load database:", e);
    }
}

async function saveLocal(id: string, entry: ProfileEntry) {
    if (!entry.avatar && !entry.banner) {
        delete localData[id];
    } else {
        localData[id] = entry;
    }
    await DataStore.set(DATA_KEY, localData);
}

// --- UI -------------------------------------------------------------------

function SetGifModal({ modalProps, user }: { modalProps: any; user: any; }) {
    const existing = localData[user.id] ?? {};
    const [avatar, setAvatar] = useState(existing.avatar ?? "");
    const [banner, setBanner] = useState(existing.banner ?? "");

    return (
        <ModalRoot {...modalProps} size={ModalSize.MEDIUM}>
            <ModalHeader>
                <Forms.FormTitle tag="h2">GIF Profile - {user.username}</Forms.FormTitle>
                <ModalCloseButton onClick={modalProps.onClose} />
            </ModalHeader>

            <ModalContent>
                <Forms.FormSection>
                    <Forms.FormTitle>Avatar GIF URL</Forms.FormTitle>
                    <TextInput value={avatar} onChange={setAvatar} placeholder="https://example.com/avatar.gif" />

                    <Forms.FormTitle className={Margins.top16}>Banner GIF URL</Forms.FormTitle>
                    <TextInput value={banner} onChange={setBanner} placeholder="https://example.com/banner.gif" />

                    <Forms.FormText className={Margins.top16}>
                        Leave a field empty to keep Discord's default. After saving, close and
                        reopen the profile to see the change.
                    </Forms.FormText>
                </Forms.FormSection>
            </ModalContent>

            <ModalFooter>
                <Button
                    color={Button.Colors.GREEN}
                    onClick={async () => {
                        await saveLocal(user.id, {
                            avatar: avatar.trim() || undefined,
                            banner: banner.trim() || undefined
                        });
                        Toasts.show({
                            message: "GIF profile saved - reopen the profile to see it",
                            id: Toasts.genId(),
                            type: Toasts.Type.SUCCESS
                        });
                        modalProps.onClose();
                    }}
                >
                    Save
                </Button>
                <Button
                    color={Button.Colors.RED}
                    look={Button.Looks.LINK}
                    onClick={async () => {
                        await saveLocal(user.id, {});
                        Toasts.show({
                            message: "Cleared GIF profile",
                            id: Toasts.genId(),
                            type: Toasts.Type.MESSAGE
                        });
                        modalProps.onClose();
                    }}
                >
                    Clear
                </Button>
            </ModalFooter>
        </ModalRoot>
    );
}

const UserContextMenu: NavContextMenuPatchCallback = (children, { user }: { user?: any; }) => {
    if (!user) return;
    const group = findGroupChildrenByChildId("user-profile", children) ?? children;
    group.push(
        <Menu.MenuItem
            id="vc-set-gif-profile"
            label="Set GIF Profile"
            action={() => openModal(props => <SetGifModal modalProps={props} user={user} />)}
        />
    );
};

// --- Plugin ---------------------------------------------------------------

export default definePlugin({
    name: "GifProfiles",
    description: "Override any user's avatar and banner with an animated GIF, client-side. Visible only to Vencord users running this plugin.",
    authors: [{ name: "you", id: 0n }],
    settings,

    contextMenus: {
        "user-context": UserContextMenu
    },

    patches: [
        // Replace the avatar URL resolver with our wrapper.
        {
            find: "getUserAvatarURL:",
            replacement: {
                match: /(getUserAvatarURL:)(\i),/,
                replace: "$1$self.getAvatarHook($2),"
            }
        },
        // Replace the profile banner preview URL when we have a custom one.
        {
            find: ':"SHOULD_LOAD");',
            replacement: {
                match: /\i(?:\?)?\.getPreviewBanner\(\i,\i,\i\)(?=.{0,100}"COMPLETE")/,
                replace: "$self.useBannerHook(arguments[0])||$&"
            }
        }
    ],

    // Called by the avatar patch: wraps the original resolver.
    getAvatarHook: (original: (user: any, animated?: boolean, size?: number) => string) =>
        (user: any, animated?: boolean, size?: number) => {
            if (settings.store.nitroFirst && typeof user?.avatar === "string" && user.avatar.startsWith("a_"))
                return original(user, animated, size);
            return getCustomAvatar(user?.id) ?? original(user, animated, size);
        },

    // Called by the banner patch: return a URL string or undefined to fall through.
    useBannerHook(props: any) {
        const id = props?.displayProfile?.userId ?? props?.user?.id;
        if (settings.store.nitroFirst && props?.displayProfile?.banner) return undefined;
        return getCustomBanner(id) ?? undefined;
    },

    async start() {
        localData = (await DataStore.get<Database>(DATA_KEY)) ?? {};
        await refreshRemote();
    }
});

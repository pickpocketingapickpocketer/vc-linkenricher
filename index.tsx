/*
 * LinkEnricher - Vencord user plugin
 *
 * When you send a message containing a TikTok / Instagram / X(Twitter) link,
 * the original link is REPLACED in-place with a media-embed mirror link so the
 * actual video/image renders inside Discord. The original is not kept.
 *
 * Mirrors used (all configurable in plugin settings):
 *   x.com / twitter.com  -> fxtwitter.com
 *   tiktok.com           -> d.tnktok.com   (vxtiktok is dead; tnktok.com is the
 *                                            maintained fxTikTok service. The "d."
 *                                            subdomain = direct video/image embed)
 *   instagram.com        -> kkinstagram.com
 */

import {
    addMessagePreSendListener,
    MessageObject,
    removeMessagePreSendListener
} from "@api/MessageEvents";
import { definePluginSettings } from "@api/Settings";
import definePlugin, { OptionType } from "@utils/types";

const settings = definePluginSettings({
    twitter: {
        type: OptionType.BOOLEAN,
        description: "Fix X / Twitter links",
        default: true
    },
    tiktok: {
        type: OptionType.BOOLEAN,
        description: "Fix TikTok links",
        default: true
    },
    instagram: {
        type: OptionType.BOOLEAN,
        description: "Fix Instagram links",
        default: true
    },
    twitterDomain: {
        type: OptionType.STRING,
        description: "Mirror domain for X / Twitter",
        default: "fxtwitter.com"
    },
    tiktokDomain: {
        type: OptionType.STRING,
        description: "Mirror domain for TikTok (d.tnktok.com = direct video/image; tnktok.com = with stats)",
        default: "d.tnktok.com"
    },
    instagramDomain: {
        type: OptionType.STRING,
        description: "Mirror domain for Instagram (these change often; kkinstagram/ddinstagram)",
        default: "kkinstagram.com"
    }
});

const URL_REGEX = /https?:\/\/[^\s<>]+/g;

function getMirror(raw: string): string | null {
    let u: URL;
    try {
        u = new URL(raw);
    } catch {
        return null;
    }

    const host = u.hostname.replace(/^www\./, "").toLowerCase();

    if (
        settings.store.twitter &&
        (host === "twitter.com" || host === "x.com")
    ) {
        u.hostname = settings.store.twitterDomain;
        return u.toString();
    }

    if (
        settings.store.tiktok &&
        (host === "tiktok.com" || host.endsWith(".tiktok.com"))
    ) {
        u.hostname = settings.store.tiktokDomain;
        return u.toString();
    }

    if (
        settings.store.instagram &&
        (host === "instagram.com" || host.endsWith(".instagram.com"))
    ) {
        u.hostname = settings.store.instagramDomain;
        return u.toString();
    }

    return null;
}

function enrich(content: string): string {
    if (!content) return content;

    // Replace every supported link in-place with its mirror. The original link
    // is removed entirely; only the mirror (which embeds the media) remains.
    return content.replace(URL_REGEX, original => {
        const mirror = getMirror(original);
        return mirror ?? original;
    });
}

let listener: ((channelId: string, msg: MessageObject) => void) | undefined;

export default definePlugin({
    name: "LinkEnricher",
    description:
        "Replaces your TikTok/Instagram/X links with a media-embed mirror so the video/image actually shows in Discord.",
    authors: [{ name: "you", id: 0n }],
    settings,

    start() {
        listener = (_channelId, msg) => {
            msg.content = enrich(msg.content);
        };
        addMessagePreSendListener(listener);
    },

    stop() {
        if (listener) removeMessagePreSendListener(listener);
        listener = undefined;
    }
});

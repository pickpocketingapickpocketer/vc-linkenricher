# linkenricher

a vencord plugin that fixes tiktok, instagram, and x/twitter links so the video or image actually embeds in discord instead of showing a useless card.

discord can't embed media from these sites directly. this plugin rewrites the link before you send it, swapping the domain for a mirror service that discord *can* embed, so whoever's in the chat sees the actual video or photo without having to tap through.

## what it does

when you send a message containing a link from one of these sites, the link is replaced in place with its mirror before it goes out. the original link isn't kept alongside it.

| site | mirror used by default |
| --- | --- |
| x.com / twitter.com | fxtwitter.com |
| tiktok.com | d.tnktok.com |
| instagram.com | kkinstagram.com |

each of these is a plugin setting, so you can point to a different mirror if one of them goes down or you find one you like better. each site can also be toggled off individually.

## install

you need a vencord install [built from source](https://docs.vencord.dev/installing/), userplugins don't work with the regular installer build. then:

```sh
cd Vencord/src/userplugins
git clone https://github.com/pickpocketingapickpocketer/vc-linkenricher LinkEnricher
cd ../..
pnpm build
```

restart discord, then enable **LinkEnricher** in settings → plugins.

## notes

- mirror domains for these services come and go, if embeds stop working check whether the default has died and swap in a working one via settings
- this only touches messages you send, it doesn't rewrite links other people post

## license

[gpl 3.0](LICENSE), same as vencord.

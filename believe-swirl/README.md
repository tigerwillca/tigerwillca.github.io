# Believe Swirl

A minute of warm light, and one kind line for today. No account and no tracking. It works offline, and it can be added to an iPhone home screen from Safari: Share, then Add to Home Screen.

The swirl style someone picks is saved only on that device (`localStorage` key `believe-swirl-look`). On an iPhone, Safari shows a short Home Screen hint once; closing it is remembered on that device (`believe-swirl-install-hint`).

Personal lines live only on that phone (`believe-swirl-words`). The opening-sound choice is `believe-swirl-chime`. An optional birthday, month and day only, is `believe-swirl-birthday`. None of these are in this repo, and the page never sends them anywhere.

## My words

Open **My words** to add, edit, reorder, or remove lines. One line shows each day. If the list is empty, a built-in line shows instead. Removing a line can be undone. Replacing saved lines asks for confirmation.

**Copy a backup** puts the lines on the clipboard. The same text appears underneath. To restore them, paste into **Paste words here** and tap **Replace with pasted words**.

## Opening sound

A soft chime plays on the tap that starts a minute. It is a local audio file, so an iPhone’s silent switch can quiet it. The ♪ button is a separate soft hum. In My words, **Opening sound is on** turns the chime off, and that choice stays on the phone.

The file is `sounds/open.m4a` in this folder. To use a personal recording later (a voice, a bell, or a few notes of a song):

1. Replace `sounds/open.m4a` with the new clip. Keep that exact file name. About two seconds is a good length.
2. Open `sw.js` and bump the cache name so phones that already installed the app pick up the new sound. See the steps under the support link below.

The page does not download audio from anywhere else. If the file is missing, the minute still starts, just without the chime.

## Birthday swirl

Choose an optional month and day under **Your birthday** in My words. On that day, the swirl turns golden and rose, and the line is "Happy Birthday!" February 29 is shown on February 28 in years that are not leap years.

To preview the birthday swirl without setting a date, use the page address with ?preview=birthday at the end. This does not save a date.

## Updating

After changing any app file, increase the cache version in sw.js so installed copies pick up the update.

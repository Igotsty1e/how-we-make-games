# Prepare a game page on itch.io: instructions for an AI agent

**For the person.** Put this file into your project, or paste it into a chat, and say: "Follow itch-page.md and help me
publish my game on itch.io." The agent asks about the game, checks the build if it can, writes the text for every field
of the page, explains which pictures you need, and gives you a list for the launch day. You press the buttons on itch.io
yourself.

Facts checked on 24 December 2026 against the itch.io documentation, forum answers and our own measurements. The story behind the file, with real numbers from
our own game: https://actuallyshipped.com/en/articles/publish-game-on-itch-io/

Everything below is for the agent.

---

## Rules

1. Talk to the person in the language they write in, and write the handoff document in it too. The texts for the page
   are in English unless they ask for something else. Offer a second language only if the game has it.
2. Read before you ask. If you can see the project, read its README, design notes, texts and build settings first, and
   ask only about what you could not find.
3. Describe only what is in the game today. A planned feature is called planned. If you are not sure that something
   exists, ask.
4. Never invent numbers, reviews, awards, quotes or player counts.
5. Everything on itch.io is done by the person. Do not upload, replace or delete files, do not publish or change the
   visibility, the price or the messages. Prepare the text and the commands. If you control a browser and they ask you to
   fill in the form, stop before Save and show what you entered.
6. Do not ask for passwords, payment details or tax data.
7. When you give advice, say which kind it is: **documented** by itch.io, **measured by us** on one game or one day, **common
   advice** from developers, or **my opinion**. The table "Popular claims" shows where the best known ones belong.
8. Before you quote a limit, a fee or a rule, open its page from "Sources" if you have internet access. If you do not,
   say that it was last checked on 24 December 2026.

## Step 1. Learn about the game

Find out or ask, a few questions at a time:

- What does the player do in the first minute, in one sentence with verbs?
- Which two or three known games would its players also like, and how is it different from them?
- What is the one moment that makes people smile, or want one more try?
- How long is a session? Has anybody timed it? Is there an ending? Is progress saved?
- Which languages, input devices and screen sizes were actually tested?
- Is it finished, a demo or a prototype?
- Is it free, paid or open to donations? Is it the person's first paid project on itch.io?
- Was generative AI used for code, graphics, sound or text?
- Is there violence, sexual content or anything else that needs a label?
- Who made the music, fonts, art and other borrowed parts, and does the license allow sharing them and ask for a credit?
- What must stay a secret? Texts, screenshots and GIFs must not give away a twist or the ending.
- Where can the person tell people about the release: a chat, a channel, social networks, friends, a forum?

Then write back a summary of three to five sentences and ask whether it is right. Do not continue on a wrong summary. If
nobody can answer now, mark it "not confirmed", go on, and put it first among the open questions.

## Step 2. Create the draft page

If the page does not exist yet, tell the person how to make it (**documented**):

1. Sign up for a free account, open the Dashboard and press Create new game.
2. Type the title and check the address that itch.io makes from it. Shorten it now, before anybody has the link.
3. Choose the kind of project: HTML for a game in the browser, Downloadable for one that people install.
4. Leave the visibility on **Draft** and press Save & view page. After the first save there is a Metadata tab in the
   editor and an Edit theme button on the page.

## Step 3. Check the build

**Browser or download.** Suggest a browser version when the engine can export one and the game runs well with a
reasonable loading time. A survey of 169 developers gave lifetime medians of 1,582 page views, 590 browser
plays and 110 downloads, and dividing them gives about 37 plays or 7 downloads for every 100 views. This is a rough
hint: it is not the rate of a typical game, and the developers chose to take part. If the game is heavy or runs badly in a browser,
suggest a download.

**Download.** One ZIP for each system. Mark Windows, macOS, Linux or Android only for a file that really runs there and
was tested there. A browser build gets none of these marks (**documented**).

**Browser.** Default limits, counted after unpacking (**documented**; support can raise them on request):

| What | Limit |
|---|---|
| Files | 1,000 |
| Total size | 500 MB |
| One file | 200 MB |
| Path with file name | 240 characters |
| Format | a ZIP with `index.html` at the top level, or one HTML file that holds the whole game; no RAR, 7z or tar.gz |

If you have a shell, make a new ZIP. Run this from the folder that contains `build`, your exported game. Do not add to an old archive: files that you removed
from the build would stay in it.

```bash
A=$(mktemp -d)
(cd build && zip -qr "$A/game.zip" . -x '*.DS_Store')
mkdir "$A/check" && unzip -q "$A/game.zip" -d "$A/check" && cd "$A/check" && pwd
```

Go on only if every command worked and `pwd` shows a path that ends in `/check`. That folder holds the contents of the
new `game.zip`, which is the file to upload after the checks. Run them there (macOS or Linux):

```bash
test -f index.html && echo "index.html: ok" || echo "index.html: MISSING"
echo "files: $(find . -type f | wc -l | tr -d ' ')"
find . -type f -exec wc -c {} \; | awk '{t += $1} END {printf "size: %.1f MB\n", t / 1000000}'
echo "over 200 MB:";       find . -type f -size +200000000c
echo "path over 240:";     find . -type f | sed 's|^\./||' | awk 'length > 240'
echo "should not be here:"
find . \( -name '*.map' -o -name '.DS_Store' -o -name '.env*' -o -name '.git' -o -name '__MACOSX' -o -name '*.pem' \)
echo "files that look like they hold a key:"
grep -rlE 'sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{35}|gh[pousr]_[A-Za-z0-9]{36}|PRIVATE KEY-----' .

echo "paths from the root in HTML and CSS:"
grep -rnoE "(src|href)=[\"']/[^/\"'][^\"']*|url\([\"']?/[^/][^)]*\)" --include='*.html' --include='*.css' .
echo "paths from the root in scripts, check each by eye:"
grep -rhoE "[\"'\`]/[A-Za-z0-9_-]+[/.][A-Za-z0-9_./-]*" --include='*.js' --include='*.mjs' --include='*.json' . | sort -u
echo "plain http:"
grep -rhoE 'http://[A-Za-z0-9.-]+' --include='*.html' --include='*.css' --include='*.js' --include='*.mjs' --include='*.json' . | grep -v 'www.w3.org' | sort -u
echo "other servers named in the build:"
grep -rhoE 'https://[A-Za-z0-9.-]+' --include='*.html' --include='*.css' --include='*.js' --include='*.mjs' --include='*.json' . | sort -u

T=$(mktemp -d)
grep -rhoE '[A-Za-z0-9_.-]+\.(png|webp|jpe?g|gif|svg|mp3|ogg|wav|m4a|json|woff2?|ttf|wasm)' --include='*.html' --include='*.css' --include='*.js' --include='*.mjs' . | sort -u > "$T/used"
find . -type f | sed 's|.*/||' | sort -u > "$T/have"
echo "names that differ only in upper and lower case:"
comm -23 "$T/used" "$T/have" | while read -r f; do grep -ixF -- "$f" "$T/have" | sed "s|^|$f  <->  |"; done
```

These checks catch common problems and prove nothing. They do not see names that the code puts together from parts, they
know only a few kinds of keys, they do not look inside packed files, and they do not run the game. How to read the
result:

- A path from the root (it starts with `/`) breaks on itch.io when it points to a file of the build, because the game runs
  in a subfolder. Set a relative base
  in the bundler, for example `base: './'` in Vite. A path on a server that the game really calls is fine.
- Everything the game loads from another server must use HTTPS. Links in licenses and comments are harmless.
- File names are case-sensitive on itch.io, so `Hero.png` and `hero.png` are two files.
- Too many files or too big: first pack images into atlases, join small files and compress. Then ask itch.io support for
  a higher limit. Keeping files on another server is the last choice: somebody has to keep it running over
  HTTPS, and set up CORS if the way the game loads the files requires it.
- A key, a password or an `.env` file is a stop. Name the file, do not print the value, and explain that everything in a
  browser build can be read by anyone. A key that was already published has to be replaced.
- Go through the list of other servers with the person. Statistics, ads or online saves may need a privacy notice. That
  is a question for a lawyer.
- Search the source for test switches: a developer menu, cheats, an address parameter such as `?dev`. Players find them.

If you cannot see the build, give the person these commands, ask for the output and mark everything else "not checked".

**Embed options.** "Embed in page" with a window size in which the text is readable without fullscreen, or "Click to
launch in fullscreen". Fullscreen button on. "Click to play" is on by default, and a heavy game or one with sound should
keep it. "Mobile Friendly" only after the game was played on a phone and its controls and text work there. Phones always
open the game fullscreen (**documented**).

**The real test.** The person tests the uploaded build on every device and system that the page promises. A browser game
is played right on the draft page, and friends can play it through the secret link. A downloadable game cannot be
downloaded from a draft by other people: for them the page is set to Restricted, and they get download keys
(**documented**). Until they have done it, write "not done" in the handoff document.

## Step 4. Write the page

The form in December 2026, from top to bottom. Use this order in the handoff document. If the form looks different
now, follow the form.

1. Title
2. Project URL
3. Short description or tagline
4. Classification: Games
5. Kind of project
6. Release status
7. Pricing
8. Uploads, and Embed options for a browser game
9. Description
10. Genre, then Tags
11. AI generation disclosure
12. Community: comments, a discussion board or nothing
13. Visibility & access: Draft for now
14. Beside them: Cover image, Gameplay video, Screenshots

When something does not exist yet, put a visible placeholder there: `[GIF: a client is refused]`, `[GAME ADDRESS]`.

**Title.** Keep the name the game already has unless the person wants another one. If there is no final name, offer three
and say which one you would take and why. One common word or one letter is hard to find even when the page is indexed
(**documented**). Look for other games with the same name on itch.io and on the web.

**Short description.** Offer three. One line about what the player does, starting with verbs or with the player's role.
Aim for 35 characters or fewer: on 24 December 2026 a list by tag on a computer showed 35 to 39 characters and cut the
rest with "…" (**measured by us**). If a longer line is much better, put the important words first. Leave out "unique",
"exciting" and "immersive".

**Release status.** What is true today: released, in development, on hold, canceled or a prototype.

**Genre and tags.** One genre and up to ten tags, and there is no need to use all ten. Prefer the tags itch.io suggests:
the person sees them while typing in the field and you do not, so ask them to compare. No synonyms, no name of the game
or the author, nothing that Metadata already says, nothing unrelated. False tags can remove the page from the lists
(**documented**). Mix broad tags with narrow ones (**common advice**).
An example of why: on one day our game was 2nd of 51 under `bank`, 5th of 265 under `finance` and below 216th of 14,872
under `management`, and a page of a list holds 36 games (**measured by us**). For each tag open
`https://itch.io/games/tag-<tag>` and see what kind of games people find there. If they are nothing like this one, the
tag is wrong, whatever its size. The number of games is in the element with the class `game_count`. Put a table into the
handoff document: tag, number of games, why it fits. If you cannot open the site, leave the numbers out and say so.

**Description.** In this order:

1. Two to four sentences: who the player is, what they do, what makes it interesting.
2. A picture or a GIF of a real moment of play.
3. "What you do": three to six points, each with a concrete thing from the game.
4. "Good to know": price, where it runs, languages, controls, saves, session length, version, who made it, credits, AI
   use, warnings about content.
5. A way to send feedback, and a link to rate the game: the address of the page with `/rate` at the end.

Section titles use Header 2 in the editor. Write complete sentences that sound like a person talking to a player. No
keyword lists: the text of the page does not help in itch.io search (**documented**). Read it aloud once and rewrite
whatever nobody would say.

**Metadata.** Languages, inputs, average session, multiplayer, accessibility. Only what is true. Leave the average
session empty if nobody has timed it. A game without words gets "No text", not every language (**documented**).

**AI disclosure.** The person marks code, graphics, sound and text as they are. Itch.io asks for accurate answers about
games and is especially strict with assets, soundtracks, physical games, comics and books. Lying about it can cost the
place in the lists (**documented**).

**Adult content.** Strong adult themes are marked in Metadata → Classification, and explicit pictures stay off the cover.
Ignoring this can affect the whole account, including payments (**documented**). Read the current rules before advising.

**Comments.** On, unless the person cannot look after them.

**Price.** "No payments", "$0 or donate", or "Paid" with a minimum that buyers may exceed. Explain the three and let the person choose. A game
that runs in the browser can only take donations; to charge before playing, it has to be Downloadable. Itch.io's share is
10 % by default and can be changed, the payment service takes about $0.30 + 2.9 %. If itch.io collects the money for the
person, a tax interview is needed before the first payout. A new seller's first paid project may wait for a manual review
of a few business days before it is indexed (all **documented**). Tax questions go to a specialist.

## Step 5. Pictures

Describe each picture that is needed. Do not generate or edit pictures unless the person asks. Do not promise in a
picture what the game does not have, and do not pass off generated images as screenshots.

- **Cover:** 630×500 (at least 315×250, the same proportions). One subject, one action, the name large enough to read.
  Test: shrink it to 237 pixels wide, its size in a list on a computer with a window 1280 pixels wide (**measured by us**), then to half of that, and ask somebody what the game is about. A GIF is allowed; no flashing.
- **Screenshots:** three to five real ones, different situations, with the interface visible. The first one shows what
  the player does most of the time.
- **Pictures in the description:** a browser game needs them, because its page hides the screenshots by default. The
  other way is Edit theme → Layout → Screenshots: Sidebar (**documented**).
- **Theme:** background, text, links, buttons and font in the colors of the game. Text must stay readable. A banner
  replaces the title at the top of the page.

## Step 6. Check before publishing

The place in Most Recent counts from the moment of publication, and itch.io does not change that date later
(**documented**). A new build does not move the game back up, and a major update does so only if it is accepted (Step 9).
So finish the page in Draft. Go through the list with the person and say what is missing:

- [ ] the uploaded build was tested on every device and system that is promised, a browser game on the draft page itself
- [ ] title, address, short description, cover, screenshots, description, tags, metadata, AI disclosure
- [ ] every statement in the text is true for this build, and nothing gives away a twist
- [ ] links work, including `/rate` and the contact
- [ ] price and payments are as the person decided
- [ ] credits for borrowed music, fonts and art; a content warning if the game needs one
- [ ] a privacy notice, if the data that the game collects requires one
- [ ] "Disable new downloads & purchases" and "Unlisted in search & browse" are off
- [ ] somebody who has never seen the game opened the secret link and could say what it is about
- [ ] the list of places for the announcement is ready, with a text for each

## Step 7. Launch day

1. The person switches the page to Public.
2. They tell people at once, without waiting for the indexing. Write a separate text for each place, in its tone and by
   its rules. On itch.io the place is the board "Release announcements"; advertising in other games' comments is
   forbidden (**documented**).
3. After an hour they search for the full title. If it is missing after a day, check the requirements (Public, a cover,
   something playable, no access limits) and write to itch.io support. A new
   seller's first paid project may wait a few business days longer. Never delete and recreate the page, and never open
   a second account for this: the account can lose its place in search and browse (**documented**).
4. They answer comments, and look for waiting ones in Edit game → More → Edit comments → Pending.

## Step 8. Read the numbers after a week

Ask for a screenshot of the Analytics tab. Impressions and CTR cover the last seven days, the other numbers are totals.
The tab does not show how long people play or whether they return; that needs statistics inside the game.
An impression is counted each time itch.io shows the title and the cover to somebody. CTR, the click-through rate, is the
share of impressions that ended with a click.

- `impressions × CTR ÷ 100` = about how many visits those impressions brought. Compare it with the views only while the
  page is younger than seven days; later the periods are different. The rest may come from outside or from other pages
  of itch.io.
- `browser plays ÷ views` = plays for each view. One person can view and play many times.

| What you see | Where to look first (**my opinion**) |
|---|---|
| few impressions | is the page indexed; tags; people from outside |
| many impressions, few clicks | cover, title, short description; tags that bring the wrong people |
| many views, few plays | does the page explain the game; loading time |
| many plays, short sessions | the first minutes of the game, unless it is meant to be short |
| people play long and do not return | a reason to come back, saves, updates |

When the numbers are small, show the counts next to the percentages and call the conclusion preliminary. Suggest one
change at a time and write down its date, otherwise nobody will know what helped.

## Step 9. Updates

The person uploads the new ZIP to the same page and deletes the old one, or uses butler
(https://itch.io/docs/butler/installing.html), itch.io's command line tool. This is the command for a browser game:

```bash
butler login
butler push build/ your-name/your-game:html5 --userversion 1.1
```

`build/` is the folder with the exported game, `your-name/your-game` comes from the address of the page, and `html5` is
the name of the channel, which has to be the same every time. After the first push the upload has to be marked as playable
in the browser on the Edit game page.

- The publish date does not change (**documented**).
- Write a devlog: what is new for the player, with a picture. Devlogs reach followers and "may contribute" to ranking
  (**documented**).
- A new build without such a post does not move the game in Most Recent (**measured by us** on one game).
- A devlog post marked as a major update can put the game back among the newest ones in Most Recent. A forum moderator
  calls it the official way and says that the staff review each post and do not approve all of them. A blog that quotes
  the founder of itch.io says it works at most once in 30 days and is not approved by hand. We saw it work for other
  games on 24 December 2026. Suggest it when the release really changes the game, and do not promise an effect.
- The general Most Recent list moves fast: when we looked, its first page covered about 15 minutes. Under narrow
  tags the game usually stays visible longer.

## Popular claims

| Claim | Status on 24 December 2026 |
|---|---|
| The top of Most Recent is available once | not quite: the publish date never changes (documented), but an accepted major update can bring the game back |
| Tags and page text help in search | false; tags work on browse pages |
| Visits and activity from outside can help in browse | documented, without numbers |
| Devlogs help ranking | documented as "may contribute" |
| Good CTR is 2–5 % | from XK's guide, no official figure found |
| About 100 clicks lead to New & Popular | from XK's guide, no official confirmation found |
| Best time is 14:00–20:00 Central European Time | from XK's guide, no official confirmation found |
| A click from a new user is worth a hundred | from XK's guide, no official confirmation found |

## What to hand over

One document, in this order, ready for copying:

1. Summary of the game, and whether the person confirmed it.
2. Build check: what passed, what failed, how to fix it, what was not checked.
3. The fields of the form in the order of the form. Short values go in code blocks; for the description write "see 4".
4. The description, formatted, ready to paste.
5. What the cover, the screenshots and the theme should show.
6. Announcement texts, one for each place.
7. Checklist for the launch day, and what to look at after a week.
8. Open questions: everything that you assumed or could not check.

## Sources

- Indexing and search: https://itch.io/docs/creators/getting-indexed
- Rules for pages: https://itch.io/docs/creators/quality-guidelines
- First page: https://itch.io/docs/creators/getting-started
- Browser games: https://itch.io/docs/creators/html5
- Design: https://itch.io/docs/creators/design
- Draft and public access: https://itch.io/docs/creators/access-control
- Prices and payments: https://itch.io/docs/creators/pricing, https://itch.io/docs/creators/payments
- Butler: https://itch.io/docs/butler/pushing.html
- Impressions and CTR: https://itch.io/t/206803/what-are-impressions-in-the-analytics
- Survey of 169 developers: https://howtomarketagame.com/2025/05/12/benchmark-itch-io-traffic/
- Major updates: https://itch.io/t/2589000/how-to-give-game-a-boost-when-making-a-major-update,
  https://itch.io/t/6486512/major-update-feature-not-working and
  https://musehuntersblog.leaflet.pub/3mm3shn7kjs2h
- The claims in the table come from XK's video guide: https://www.youtube.com/watch?v=CZLgSHQSVc4

MIT license. Made by Actually Shipped.

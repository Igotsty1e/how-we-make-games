# How we make games

Small tools from the games we make with coding agents, free to take. Each one comes with an article on
[actuallyshipped.com](https://actuallyshipped.com/en/articles/) that tells what it was for and what went wrong.

| Folder | What it does | Needs |
|---|---|---|
| [`claude-code-my-words`](claude-code-my-words/my_words.py) | pulls what you typed out of Claude Code's session logs, including the messages you sent while it was working | Python 3.9 |
| [`balance-bots`](balance-bots/) | a tiny game and five bots that play it a thousand times each and print what happened to the money | Node 18 |
| [`itch-page`](itch-page/itch-page.md) | instructions for an AI agent that prepares a game page on itch.io with you: questions, build check, texts, launch list | any AI agent |

```bash
git clone https://github.com/Igotsty1e/how-we-make-games
cd how-we-make-games
python3 claude-code-my-words/my_words.py --list
node balance-bots/bots.mjs
```

The scripts only read and print. They need no packages and send nothing anywhere.

MIT licence.

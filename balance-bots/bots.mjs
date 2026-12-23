// Bots that play the game a thousand times each and print what happened to the money.
//
//   node bots.mjs                  the bots buy from the full list in the rules
//   node bots.mjs --shop screen    the bots buy only what the shop window shows
//   node bots.mjs --sweep          one bot, from no mistakes to 40 % of them
//   node bots.mjs --runs 5000      more games: with 1000 a share is good to about 3 points either way
//
// Node 18 or later, no packages. To use it with your own game, replace the import and the body of play().
import { DAYS, ON_SCREEN, RENT_DAY, SHOP, buy, canBuy, clientsToday, decide, endDay, newGame, nextClient } from './game.mjs'

const arg = (name, def) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? def : process.argv[i + 1] }
const RUNS = Number(arg('runs', 1000))
const LIST = arg('shop', 'rules') === 'screen' ? ON_SCREEN : Object.keys(SHOP)

/** err: the share of wrong decisions. save: from this day on, buy nothing until the rent is paid. */
const BOTS = {
  weak: { err: 0.25, save: 3 },
  average: { err: 0.15, save: 3 },
  strong: { err: 0.05, save: 3 },
  spender: { err: 0.15, save: 99 },
  'yes to all': { always: true, save: 3 },
}

/** The same seed gives the same game, so a strange result can be played again. */
function random(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function play(bot, seed) {
  const rng = random(seed), s = newGame(), days = []
  while (!s.over) {
    const day = { income: 0, bought: 0 }
    for (let n = clientsToday(s); n > 0; n--) {
      const c = nextClient(s, rng)
      const right = rng() >= (bot.err ?? 0)
      day.income += decide(s, c, bot.always ?? (right ? c.honest : !c.honest))
      const saving = s.day >= bot.save && s.paidRent === null
      for (const id of LIST) if (!saving && canBuy(s, id)) { buy(s, id); day.bought++ }
    }
    day.evening = s.money
    days.push(day)
    endDay(s)
  }
  return { paid: s.paidRent, end: s.money, days }
}

const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN)
const money = (n) => (Number.isNaN(n) ? '-' : '$' + Math.round(n))
const many = (bot) => Array.from({ length: RUNS }, (_, i) => play(bot, i * 7919 + 17))
const paid = (games) => Math.round(100 * mean(games.map((g) => +g.paid))) + ' %'

if (process.argv.includes('--sweep')) {
  for (let e = 0; e <= 40; e += 5) console.log(`${String(e).padStart(3)} % wrong   rent paid ${paid(many({ err: e / 100, save: 3 })).padStart(5)}`)
} else {
  console.log(`${RUNS} games per bot, shop: ${LIST.join(', ')}\n`)
  const row = (c) => console.log(c.map((x, i) => (i ? String(x).padStart(9) : String(x).padEnd(12))).join(''))
  row(['bot', 'rent paid', ...Array.from({ length: DAYS }, (_, i) => `day ${i + 1}`), 'cash d3', 'upgrades'])
  for (const [name, bot] of Object.entries(BOTS)) {
    const g = many(bot)
    const at = (d, k) => mean(g.filter((x) => x.days[d]).map((x) => x.days[d][k]))
    row([name, paid(g), ...Array.from({ length: DAYS }, (_, d) => money(at(d, 'income'))), money(at(RENT_DAY - 1, 'evening')),
      mean(g.map((x) => x.days.reduce((n, d) => n + d.bought, 0))).toFixed(1)])
  }
}

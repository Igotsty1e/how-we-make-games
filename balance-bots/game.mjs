// A tiny game, only its rules: five days at a counter. Every client pays you if you decide right and costs you a fine if
// you decide wrong. On the evening of day 3 the rent is due. The screen, the sound and the bots all call these functions,
// so a bot plays exactly the game a person plays.

export const RENT = 360
export const DAYS = 5
export const RENT_DAY = 3

/** Every upgrade the rules know. `pay` multiplies the reward, `clients` adds clients a day, `fine` multiplies fines. */
export const SHOP = {
  lamp: { price: 80, fine: 0.5 },
  chair: { price: 120, clients: 2 },
  sign: { price: 260, clients: 3 },
  scales: { price: 300, pay: 1.25 },
  safe: { price: 420, fine: 0.5 },
}

/** The upgrades the shop window draws. The window and the rules are two lists: that is the bug to look for. */
export const ON_SCREEN = ['lamp', 'chair']

export const newGame = () => ({ day: 1, money: 60, owned: [], paidRent: null, over: false })

const total = (s, key, start, op) => s.owned.reduce((n, id) => (SHOP[id][key] === undefined ? n : op(n, SHOP[id][key])), start)

export const clientsToday = (s) => total(s, 'clients', 10, (a, b) => a + b)

/** A client: honest or not, and what the case is worth. `rng` returns a number from 0 to 1. */
export const nextClient = (s, rng) => ({ honest: rng() < 0.65, worth: Math.round((12 + 10 * rng()) * (1 + 0.35 * (s.day - 1))) })

/** approve: true or false. Returns what the player gained or lost. */
export function decide(s, client, approve) {
  const right = approve === client.honest
  const sum = right
    ? Math.round(client.worth * total(s, 'pay', 1, (a, b) => a * b))
    : -Math.round(client.worth * 1.5 * total(s, 'fine', 1, (a, b) => a * b))
  s.money = Math.max(0, s.money + sum)
  return sum
}

export const canBuy = (s, id) => !s.owned.includes(id) && s.money >= SHOP[id].price

export function buy(s, id) {
  if (!canBuy(s, id)) throw new Error(`cannot buy ${id}`)
  s.money -= SHOP[id].price
  s.owned.push(id)
}

export function endDay(s) {
  if (s.day === RENT_DAY) {
    s.paidRent = s.money >= RENT
    if (s.paidRent) s.money -= RENT
    else s.over = true
  }
  if (s.day === DAYS) s.over = true
  s.day += 1
}

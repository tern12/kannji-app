// 「今日の5字」と復習の決まり(CLAUDE.md)だけから、正しい答えを計算する部品。アプリ(index.html)のコードは、わざと使わない
// (tools/test_60days.mjs と tools/test_records.mjs が使う)

// 種が同じなら、いつも同じ並びになる乱数
export function randomFrom(seed) {
  return function () {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- 決まりだけから計算する、正しい答え ----------
// day は、はじめの日から何日目か(0〜)。アプリのコードは使わない
export const WAIT = [1, 3, 7, 30];
export class Rule {
  constructor(all) { this.all = all; this.cards = []; this.streak = null; }  // cards: 復習に入っている字 { k, next, step, last }(入れた順)
  copy() { const r = new Rule(this.all); r.cards = this.cards.map(function (c) { return { ...c }; }); return r; }
  card(k) { return this.cards.find(function (c) { return c.k === k; }); }
  state(k) { const c = this.card(k); return !c ? "new" : c.step >= 2 ? "can" : "doing"; }
  count(state) { const me = this; return this.all.filter(function (x) { return me.state(x.k) === state; }).length; }
  // 復習の日が来た字を、古い順に
  due(day) { return this.cards.filter(function (c) { return c.next <= day; }).map(function (c, i) { return [c, i]; }).sort(function (a, b) { return a[0].next - b[0].next || a[1] - b[1]; }).map(function (x) { return x[0].k; }); }
  // 「まだ」の字を、N5 → N4 → … → N1、その中は画数の少ない順に
  fresh() {
    const me = this;
    return this.all.map(function (x, i) { return { ...x, i }; }).filter(function (x) { return me.state(x.k) === "new"; })
      .sort(function (a, b) { return (b.jlpt || 0) - (a.jlpt || 0) || a.strokes - b.strokes || a.i - b.i; }).map(function (x) { return x.k; });
  }
  pick(day, reviewsToday = 0) {
    const review = this.due(day).slice(0, 4 - reviewsToday);
    return { review, kanji: review.concat(this.fresh().slice(0, 5 - review.length)) };
  }
  write(k, day, review, good) {
    const c = this.card(k), step = review && good ? Math.min(c.step + 1, 3) : 0;
    if (c) Object.assign(c, { step, next: day + WAIT[step], last: day });
    else this.cards.push({ k, step, next: day + WAIT[step], last: day });
  }
  // 今日の残り(left: [字, 復習か])と、明日からの毎日を、全部「できた」で書いたら、k が復習に出るのは何日後か
  daysTo(k, day, left) {
    if (left.some(function (x) { return x[0] === k && x[1]; })) return 0;
    const r = this.copy();
    for (const [c, review] of left) r.write(c, day, review, true);
    for (let d = day + 1; d < day + 400; d++) {
      const p = r.pick(d);
      if (p.review.includes(k)) return d - day;
      for (const c of p.kanji) r.write(c, d, p.review.includes(c), true);
    }
    return 400;
  }
  did(day) { if (!this.streak || this.streak.day !== day) this.streak = { day, count: this.streak && this.streak.day === day - 1 ? this.streak.count + 1 : 1 }; }
}

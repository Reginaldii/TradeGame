export interface Headline {
  text: string;
  category: 'real' | 'noise' | 'irrelevant';
}

export const HEADLINES: Headline[] = [
  // Real market-moving news
  { text: 'FED CHAIR: Inflation remains above target, further rate decisions data-dependent', category: 'real' },
  { text: 'BREAKING: Jobs report beats estimates by 85,000 — unemployment falls to 3.6%', category: 'real' },
  { text: 'OIL PRICES surge 4% as OPEC announces surprise production cuts', category: 'real' },
  { text: 'NVIDIA Q3 earnings crush estimates; data center revenue up 206% YoY', category: 'real' },
  { text: 'TREASURY YIELDS spike to 16-year highs as bond selloff accelerates', category: 'real' },
  { text: 'CPI DATA: Inflation rises 0.4% month-over-month, above 0.3% consensus', category: 'real' },
  { text: 'FOMC MINUTES: Officials signal willingness to hold rates higher for longer', category: 'real' },
  { text: 'CHINA GDP misses forecast; export data weakest since 2009', category: 'real' },
  { text: 'BANKS: Regional banking sector under pressure as deposit outflows accelerate', category: 'real' },
  { text: 'TECH RALLY: Magnificent 7 stocks responsible for 80% of S&P 500 gains this year', category: 'real' },
  { text: 'EARNINGS ALERT: Major financial stock misses on revenue, shares down 8% premarket', category: 'real' },
  { text: 'GEOPOLITICAL: Tensions escalate in key oil-producing region, energy stocks surge', category: 'real' },

  // Market noise
  { text: 'Analyst raises price target on SPY to $510; maintains "outperform" rating', category: 'noise' },
  { text: "CEO of major corp appears on CNBC, says 'cautiously optimistic' about outlook", category: 'noise' },
  { text: 'Congress proposes new financial regulation bill; expected to face Senate opposition', category: 'noise' },
  { text: 'Goldman Sachs updates year-end S&P 500 target for the third time this quarter', category: 'noise' },
  { text: 'Former Fed official says central bank "may" consider rate cut "eventually"', category: 'noise' },
  { text: 'SURVEY: 62% of retail investors are "bullish" vs 58% last week', category: 'noise' },
  { text: 'Hedge fund manager on Bloomberg TV: "The market is at a critical juncture"', category: 'noise' },
  { text: 'Technical analyst says S&P 500 approaching "important resistance zone"', category: 'noise' },
  { text: 'JPMorgan strategist suggests investors "remain selective" in current environment', category: 'noise' },
  { text: 'ESG fund sees record inflows; sustainability metrics gain traction on Wall Street', category: 'noise' },

  // Irrelevant / funny
  { text: 'LOCAL NEWS: Grandma celebrates 94th birthday, credits longevity to daily oatmeal', category: 'irrelevant' },
  { text: 'VIRAL: Local duck steals entire bag of chips from unsuspecting tourist in park', category: 'irrelevant' },
  { text: 'WORLD RECORD: Man sets new record for longest continuous nap at 26 hours', category: 'irrelevant' },
  { text: "TRADER'S CAT: Whiskers the tabby predicted rain 7 of last 8 times by hiding under bed", category: 'irrelevant' },
  { text: "FOOD NEWS: Man spends entire paycheck at hot sauce convention, wife 'not surprised'", category: 'irrelevant' },
  { text: "MAYOR DECLARES: Tuesday officially 'Pancake Appreciation Day' in Springfield", category: 'irrelevant' },
  { text: 'STUDY: Office workers consume average of 847 cups of coffee per year', category: 'irrelevant' },
  { text: 'BREAKING: Local man finally finishes puzzle that has been on kitchen table since 2019', category: 'irrelevant' },
  { text: "ZOO ESCAPE: Capybara named 'Inflation' escapes enclosure, found eating investor's lunch", category: 'irrelevant' },
  { text: 'SPORTS: Minor league mascot retires after 12 years, given standing ovation by crowd of 47', category: 'irrelevant' },
  { text: "RESEARCH: Scientists confirm that Monday mornings are, in fact, the worst", category: 'irrelevant' },
  { text: "WEATHER: Meteorologist gets forecast wrong for 14th consecutive day, remains 'confident'", category: 'irrelevant' },
];

export function buildTickerString(): string {
  const shuffled = [...HEADLINES].sort(() => Math.random() - 0.5);
  return shuffled.map(h => {
    const prefix = h.category === 'real' ? '🔴 ' : h.category === 'noise' ? '🟡 ' : '⚪ ';
    return `${prefix}${h.text}`;
  }).join('   ·   ');
}

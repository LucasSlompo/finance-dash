export type Quote = {
  symbol: string;
  name: string;
  price: number;
  prevClose: number;
  change: number;
  changePct: number;
  currency: string;
  time: string | null;
  spark: number[];
  /** Horários (epoch ms) de cada ponto da sparkline. */
  sparkTimes: number[];
};

export type FutureContract = {
  symbol: string;
  maturity: string;
  last: number | null;
  prevSettle: number;
  /** Preço "efetivo": último negócio, ou ajuste anterior se ainda não negociou hoje. */
  value: number;
  change: number;
  openInterest: number | null;
  trades: number | null;
};

export type Observation = { date: string; value: number };

export type MacroIndicator = {
  key: string;
  label: string;
  unit: string;
  value: number | null;
  prev: number | null;
  date: string | null;
  source: string;
};

export type FocusExpectation = {
  indicator: string;
  year: string;
  median: number;
  prevMedian: number | null;
  date: string;
};

export type NewsItem = {
  title: string;
  link: string;
  source: string;
  publishedAt: string;
};

export type Sourced<T> = {
  data: T;
  updatedAt: string | null;
  stale: boolean;
  error: string | null;
};

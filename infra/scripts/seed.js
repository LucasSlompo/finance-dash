// Popula a watchlist com ações relevantes do Ibovespa (idempotente).
const { Client } = require("pg");
require("dotenv").config({ path: ".env.development", quiet: true });

const DEFAULT = [
  ["PETR4.SA", "PETR4"],
  ["VALE3.SA", "VALE3"],
  ["ITUB4.SA", "ITUB4"],
  ["BBDC4.SA", "BBDC4"],
  ["BBAS3.SA", "BBAS3"],
  ["B3SA3.SA", "B3SA3"],
  ["WEGE3.SA", "WEGE3"],
  ["ABEV3.SA", "ABEV3"],
  ["PRIO3.SA", "PRIO3"],
  ["SUZB3.SA", "SUZB3"],
  ["RENT3.SA", "RENT3"],
  ["EMBR3.SA", "EMBR3"],
  ["ITSA4.SA", "ITSA4"],
  ["BPAC11.SA", "BPAC11"],
];

async function main() {
  const client = new Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  const { rows } = await client.query("SELECT COUNT(*)::int AS n FROM watchlist");
  if (rows[0].n === 0) {
    for (const [i, [symbol, label]] of DEFAULT.entries()) {
      await client.query(
        "INSERT INTO watchlist (symbol, label, position) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING",
        [symbol, label, i],
      );
    }
    console.log(`Seed: ${DEFAULT.length} ativos na watchlist`);
  } else {
    console.log("Seed: watchlist já populada, nada a fazer");
  }
  await client.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});

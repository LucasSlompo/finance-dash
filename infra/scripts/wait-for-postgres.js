// Aguarda o Postgres de infra/compose.yaml aceitar conexões (usado por services:wait:database).
const { execSync } = require("node:child_process");

function check(attempt = 1) {
  try {
    execSync("docker exec postgres-test pg_isready --host localhost", { stdio: "ignore" });
    console.log("\n🟢 Postgres pronto para conexões");
  } catch {
    if (attempt > 60) {
      console.error("\n🔴 Postgres não respondeu a tempo");
      process.exit(1);
    }
    process.stdout.write(".");
    setTimeout(() => check(attempt + 1), 1000);
  }
}

process.stdout.write("Aguardando Postgres");
check();

/**
 * Lista de ativos acompanhados no painel ("ações selecionadas").
 * @param pgm {import('node-pg-migrate').MigrationBuilder}
 */
export const up = (pgm) => {
  pgm.createTable("watchlist", {
    id: "id",
    symbol: { type: "varchar(24)", notNull: true, unique: true },
    label: { type: "varchar(48)", notNull: true },
    position: { type: "integer", notNull: true, default: 0 },
    created_at: { type: "timestamptz", notNull: true, default: pgm.func("now()") },
  });
};

/** @param pgm {import('node-pg-migrate').MigrationBuilder} */
export const down = (pgm) => {
  pgm.dropTable("watchlist");
};

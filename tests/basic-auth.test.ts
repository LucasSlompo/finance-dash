import { isAuthorized } from "@/lib/basic-auth";

const header = (user: string, pass: string) => `Basic ${btoa(`${user}:${pass}`)}`;

describe("isAuthorized", () => {
  it("libera tudo quando nenhuma senha está configurada", () => {
    expect(isAuthorized(null, { user: undefined, password: undefined })).toBe(true);
  });

  it("exige credenciais quando há senha configurada", () => {
    const cfg = { user: "gp", password: "s3nh@" };
    expect(isAuthorized(null, cfg)).toBe(false);
    expect(isAuthorized(header("gp", "errada"), cfg)).toBe(false);
    expect(isAuthorized(header("outro", "s3nh@"), cfg)).toBe(false);
    expect(isAuthorized(header("gp", "s3nh@"), cfg)).toBe(true);
  });

  it("usa 'admin' como usuário padrão e aceita senha com ':'", () => {
    expect(isAuthorized(header("admin", "a:b"), { user: undefined, password: "a:b" })).toBe(true);
  });

  it("rejeita cabeçalho malformado", () => {
    expect(isAuthorized("Bearer xyz", { user: undefined, password: "x" })).toBe(false);
    expect(isAuthorized("Basic !!!", { user: undefined, password: "x" })).toBe(false);
  });
});

#!/usr/bin/env node
// Integration tests for `get_category_analysis`: what the category's analysis screen adds up.
//
// Run against a LOCAL Supabase stack only:
//   supabase start
//   node supabase/tests/category-analysis-suite.mjs

import { execSync } from "node:child_process";

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || "http://127.0.0.1:54321";
const CONFIRMED_AT = "2026-11-03T12:00:00Z";
const CURRENT_MONTH = "2026-11";

function readLocalKeys() {
  const output = execSync("supabase status -o env", { encoding: "utf8" });
  const read = (name) => output.match(new RegExp(`^${name}="?([^"\\n]+)"?$`, "m"))?.[1];
  const anonKey = read("ANON_KEY");
  const serviceRoleKey = read("SERVICE_ROLE_KEY");
  if (!anonKey || !serviceRoleKey) {
    throw new Error("Could not read local keys from `supabase status -o env`. Is `supabase start` running?");
  }
  return { anonKey, serviceRoleKey };
}

const { anonKey: ANON_KEY, serviceRoleKey: SERVICE_ROLE_KEY } = readLocalKeys();

async function httpJson(url, init) {
  const response = await fetch(url, init);
  const text = await response.text();
  let body;
  try {
    body = text.length > 0 ? JSON.parse(text) : undefined;
  } catch {
    body = text;
  }
  return { status: response.status, ok: response.ok, body };
}

const userHeaders = (token) => ({ apikey: ANON_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json", Prefer: "return=representation" });

const callRpc = (token, name, params) =>
  httpJson(`${SUPABASE_URL}/rest/v1/rpc/${name}`, { method: "POST", headers: userHeaders(token), body: JSON.stringify(params) });

const userRest = (user, method, path, payload) =>
  httpJson(`${SUPABASE_URL}/rest/v1/${path}`, { method, headers: userHeaders(user.accessToken), body: payload ? JSON.stringify(payload) : undefined });

async function service(method, path, payload) {
  const response = await httpJson(`${SUPABASE_URL}/rest/v1/${path}`, {
    method,
    headers: { apikey: SERVICE_ROLE_KEY, Authorization: `Bearer ${SERVICE_ROLE_KEY}`, "Content-Type": "application/json", Prefer: "return=representation" },
    body: payload ? JSON.stringify(payload) : undefined,
  });
  if (!response.ok) {
    throw new Error(`Service-role ${method} ${path} failed (${response.status}): ${JSON.stringify(response.body)}`);
  }
  return response.body;
}

async function signUp(email) {
  const response = await httpJson(`${SUPABASE_URL}/auth/v1/signup`, {
    method: "POST",
    headers: { apikey: ANON_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "Analysis-Suite-Password-1!" }),
  });
  if (!response.ok || !response.body?.access_token) {
    throw new Error(`Signup failed for ${email}: ${JSON.stringify(response.body)}`);
  }
  return { userId: response.body.user.id, accessToken: response.body.access_token };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function assertEqual(actual, expected, label) {
  assert(JSON.stringify(actual) === JSON.stringify(expected), `${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

async function seedUser(user, runId, label, expenseRootId) {
  await service("POST", "profiles", { id: user.userId, email: `${label}-${runId}@example.com`, display_name: label });
  const [category] = await service("POST", "categories", {
    code: `${label}-food-${runId}`, name: `${label} food`, impact_type: "EXPENSE", parent_id: expenseRootId, user_id: user.userId,
  });
  const [connection] = await service("POST", "financial_connections", {
    user_id: user.userId, source_provider: "LEGACY", source_connection_id: `${label}-conn-${runId}`,
    institution_name: "Analysis Test Bank", status: "UPDATED",
  });
  const [account] = await service("POST", "financial_accounts", {
    user_id: user.userId, connection_id: connection.id, source_provider: "LEGACY", source_account_id: `${label}-acc-${runId}`,
    type: "BANK", subtype: "CHECKING_ACCOUNT", name: "Analysis Test Account", currency_code: "BRL",
  });
  return { ...user, categoryId: category.id, connectionId: connection.id, accountId: account.id };
}

let sequence = 0;

function buildTests({ userA, userB }) {
  const tests = [];
  const test = (name, run) => tests.push({ name, run });

  const analyse = (user, overrides = {}) =>
    callRpc(user.accessToken, "get_category_analysis", { p_category_id: userA.categoryId, p_impact_type: "EXPENSE", p_month: CURRENT_MONTH, ...overrides });
  const analysis = async (overrides) => {
    const response = await analyse(userA, overrides);
    assert(response.ok, `get_category_analysis: expected 200, got ${response.status}: ${JSON.stringify(response.body)}`);
    return response.body;
  };
  const monthOf = async (month, overrides) => (await analysis(overrides)).months.find((row) => row.month === month);

  const addPlanned = async (month, title, amountCents, status = "PLANNED") => {
    const [row] = await service("POST", "planned_entries", {
      user_id: userA.userId, month, title, impact_type: "EXPENSE", category_id: userA.categoryId, amount_cents: amountCents, status,
      manually_confirmed_at: status === "RECONCILED" ? CONFIRMED_AT : null,
    });
    return row;
  };
  const addImported = async (month, description, amountCents, overrides = {}) => {
    sequence += 1;
    const [row] = await service("POST", "imported_transactions", {
      user_id: userA.userId, connection_id: userA.connectionId, account_id: userA.accountId, competency_month: month, description, amount_cents: amountCents, direction: "DEBIT", impact_type: "EXPENSE",
      posted_at: `${month}-05T00:00:00Z`, internal_category_id: userA.categoryId, status: "POSTED",
      source_provider: "LEGACY", source_transaction_id: `analysis-${userA.userId}-${sequence}`, ...overrides,
    });
    return row;
  };

  test("a category without movements has no months and no entries", async () => {
    const result = await analysis();
    assertEqual([result.months, result.topEntries], [[], []], "analysis");
  });

  test("splits what is settled from what is pending and leaves cancelled entries out", async () => {
    await addPlanned("2026-11", "Consulta", 5000);
    await addPlanned("2026-11", "Banho", 3000, "RECONCILED");
    await addPlanned("2026-11", "Cancelado", 9000, "CANCELLED");
    const row = await monthOf("2026-11");
    assertEqual([row.settledCents, row.pendingCents, row.expenseCents], [3000, 5000, 3000], "november");
  });

  test("a refund reduces the total; hidden and deleted items do not count", async () => {
    await addImported("2026-10", "Loja", 10000);
    await addImported("2026-10", "Loja estorno", 4000, { direction: "CREDIT" });
    await addImported("2026-10", "Oculto", 7000, { is_hidden_from_budget: true });
    await addImported("2026-10", "Removido", 7000, { deleted_at: CONFIRMED_AT });
    const row = await monthOf("2026-10");
    assertEqual([row.settledCents, row.expenseCents], [6000, 6000], "october");
  });

  test("a reconciled purchase counts once, by what was really paid, even without its own category", async () => {
    const planned = await addPlanned("2026-09", "Veterinario previsto", 20000, "RECONCILED");
    const paid = await addImported("2026-09", "Veterinario", 21000, { internal_category_id: null });
    await service("POST", "reconciliation_matches", {
      user_id: userA.userId, planned_entry_id: planned.id, imported_transaction_id: paid.id, status: "MANUAL_MATCHED", matched_by: "USER",
    });
    assertEqual((await monthOf("2026-09")).settledCents, 21000, "september");
  });

  test("groups the installments and the repeated entries, and ranks by amount and by count", async () => {
    await addImported("2026-08", "Curso 1/3", 9000);
    await addImported("2026-09", "Curso 2/3", 9000);
    for (const cents of [100, 200, 300]) {
      await addImported("2026-11", "Petisco", cents);
    }
    const { topEntries } = await analysis();
    const course = topEntries.find((entry) => entry.scope === "total" && entry.title === "Curso");
    assertEqual([course.amountCents, course.entryCount], [18000, 2], "installments");
    const month = topEntries.filter((entry) => entry.scope === "month");
    assertEqual(month.map((entry) => [entry.title, entry.amountRank, entry.countRank]), [["Banho", 1, 2], ["Petisco", 2, 1]], "month ranking");
  });

  test("the year covers its later months, the total stops at the selected one", async () => {
    await addPlanned("2026-12", "Hotel", 50000, "RECONCILED");
    await addPlanned("2027-01", "Ano seguinte", 1000, "RECONCILED");
    const { months, topEntries } = await analysis();
    const scopesOf = (title) => topEntries.filter((entry) => entry.title === title).map((entry) => entry.scope);
    assertEqual([scopesOf("Hotel"), months.at(-1).month], [["year"], "2026-12"], "later months");
  });

  test("another entry type of the same category is analysed apart", async () => {
    const row = await monthOf("2026-11", { p_impact_type: "INCOME" });
    assertEqual([row.settledCents, row.pendingCents], [0, 0], "income side");
  });

  test("a user sees nothing of another user's category", async () => {
    const { body } = await analyse(userB);
    assertEqual([body.months, body.topEntries], [[], []], "other user");
  });

  test("rejects an invalid month, an invalid type and a visitor who is not signed in", async () => {
    const rejected = await Promise.all([
      analyse(userA, { p_month: "2026-13" }), analyse(userA, { p_month: null }),
      analyse(userA, { p_impact_type: "TRANSFER" }), analyse({ accessToken: ANON_KEY }),
    ]);
    assertEqual(rejected.map((response) => response.ok), [false, false, false, false], "invalid calls");
  });

  return tests;
}

async function main() {
  const runId = `${Date.now()}`.slice(-8);
  console.log(`Using SUPABASE_URL=${SUPABASE_URL}`);
  const [expenseRoot] = await service("GET", "categories?select=id&code=eq.expense");
  if (!expenseRoot) {
    throw new Error("Expected the root `expense` category. Run `supabase db reset` first.");
  }
  const [signedA, signedB] = await Promise.all([signUp(`analysis-a-${runId}@example.com`), signUp(`analysis-b-${runId}@example.com`)]);
  const userA = await seedUser(signedA, runId, "analysis-a", expenseRoot.id);
  const userB = await seedUser(signedB, runId, "analysis-b", expenseRoot.id);

  let failed = 0;
  const tests = buildTests({ userA, userB });
  for (const { name, run } of tests) {
    try {
      await run();
      console.log(`PASS  ${name}`);
    } catch (error) {
      failed += 1;
      console.log(`FAIL  ${name}\n      ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  console.log(`\n${tests.length - failed}/${tests.length} passed, ${failed} failed`);
  process.exit(failed > 0 ? 1 : 0);
}

main().catch((error) => {
  console.error("Category analysis suite crashed:", error);
  process.exit(1);
});

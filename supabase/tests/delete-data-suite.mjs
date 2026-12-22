#!/usr/bin/env node
// Integration tests for `delete_my_financial_data` ("Excluir dados" on the profile): it removes
// every financial row of the caller, keeps their profile and never touches anybody else.
//
// Run against a LOCAL Supabase stack only:
//   supabase start
//   node supabase/tests/delete-data-suite.mjs

import { execSync } from "node:child_process";

const SUPABASE_URL = process.env.SUPABASE_URL?.trim() || "http://127.0.0.1:54321";
const MONTH = "2026-11";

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
    body: JSON.stringify({ email, password: "Delete-Data-Suite-Password-1!" }),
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

// One row in every table that belongs to a user. The category is personal, and the entry, the
// template and the rule point at it, so a wrong deletion order would fail.
async function seedUser(user, label, runId, expenseRootId) {
  const owned = { user_id: user.userId };
  const insert = async (table, row) => (await service("POST", table, { ...owned, ...row }))[0];
  await service("POST", "profiles", { id: user.userId, email: `${label}-${runId}@example.com`, display_name: label });

  const category = await insert("categories", { code: `${label}-parent-${runId}`, name: `${label} parent`, impact_type: "EXPENSE", parent_id: expenseRootId });
  await insert("categories", { code: `${label}-child-${runId}`, name: `${label} child`, impact_type: "EXPENSE", parent_id: category.id });
  const connection = await insert("financial_connections", {
    institution_name: "Bank", status: "UPDATED", source_provider: "CARD_STATEMENT", source_connection_id: `${label}-${runId}`,
  });
  const account = await insert("financial_accounts", {
    connection_id: connection.id, type: "CREDIT", subtype: "CREDIT_CARD", name: "Card", source_provider: "CARD_STATEMENT", source_account_id: `${label}-${runId}`,
  });
  await insert("statement_import_batches", { bank: "NUBANK", file_name: "invoice.csv", file_hash: `${label}-${runId}` });
  const transaction = await insert("imported_transactions", {
    connection_id: connection.id, account_id: account.id, posted_at: `${MONTH}-10T12:00:00Z`, competency_month: MONTH, description: "Market",
    amount_cents: 1000, status: "POSTED", direction: "DEBIT", impact_type: "EXPENSE", internal_category_id: category.id,
    source_provider: "CARD_STATEMENT", source_transaction_id: `${label}-${runId}`,
  });
  const template = await insert("planning_templates", {
    title: "Rent", impact_type: "EXPENSE", category_id: category.id, start_month: MONTH, default_amount_cents: 1000,
  });
  const entry = await insert("planned_entries", { month: MONTH, impact_type: "EXPENSE", category_id: category.id, template_id: template.id, amount_cents: 1000 });
  await insert("reconciliation_matches", { planned_entry_id: entry.id, imported_transaction_id: transaction.id, status: "MANUAL_MATCHED", matched_by: "USER" });
  await insert("user_category_rules", { rule_type: "MERCHANT", rule_value: `market-${label}`, target_category_id: category.id, priority: 1 });
  await insert("month_snapshots", { month: MONTH });
  await insert("month_opening_balances", { month: MONTH, amount_cents: 1000, source: "MANUAL" });
  await insert("wallet_settings", { initial_balance_cents: 1000, starts_on_month: MONTH });
  await insert("sync_events", { event_type: "TEST", processing_status: "PROCESSED" });
}

// Read from the API description, so a table added later without being deleted fails the suite.
async function tablesOwnedByUsers() {
  const { definitions } = await service("GET", "");
  return Object.keys(definitions).filter((name) => definitions[name].properties?.user_id).sort();
}

async function countRows(tables, user) {
  const entries = await Promise.all(
    tables.map(async (table) => [table, (await service("GET", `${table}?user_id=eq.${user.userId}&select=user_id`)).length])
  );
  return Object.fromEntries(entries);
}

async function main() {
  const runId = `${Date.now()}`;
  const [userA, userB] = await Promise.all([signUp(`delete-a-${runId}@example.com`), signUp(`delete-b-${runId}@example.com`)]);
  const [expenseRoot] = await service("GET", "categories?user_id=is.null&impact_type=eq.EXPENSE&parent_id=is.null&select=id&limit=1");
  await Promise.all([seedUser(userA, "del-a", runId, expenseRoot.id), seedUser(userB, "del-b", runId, expenseRoot.id)]);

  const tables = await tablesOwnedByUsers();
  const [beforeA, beforeB] = await Promise.all([countRows(tables, userA), countRows(tables, userB)]);
  const sharedBefore = (await service("GET", "categories?user_id=is.null&select=id")).length;
  const tests = [];
  const test = (name, run) => tests.push({ name, run });

  test("the fixtures cover every table that belongs to a user", async () => {
    assertEqual(tables.filter((table) => beforeA[table] === 0), [], "tables without a fixture");
  });

  test("an anonymous caller cannot run it", async () => {
    const response = await callRpc(ANON_KEY, "delete_my_financial_data", {});
    assert(!response.ok, "expected the anonymous call to be refused");
    assertEqual(await countRows(tables, userA), beforeA, "rows of A");
  });

  test("it removes every row of the caller", async () => {
    const response = await callRpc(userA.accessToken, "delete_my_financial_data", {});
    assert(response.ok, `expected success, got ${response.status}: ${JSON.stringify(response.body)}`);
    const after = await countRows(tables, userA);
    assertEqual(tables.filter((table) => after[table] > 0), [], "tables that still have rows");
  });

  test("it keeps the profile of the caller", async () => {
    assertEqual((await service("GET", `profiles?id=eq.${userA.userId}&select=id`)).length, 1, "profile of A");
  });

  test("it does not touch another user or the shared categories", async () => {
    assertEqual(await countRows(tables, userB), beforeB, "rows of B");
    assertEqual((await service("GET", "categories?user_id=is.null&select=id")).length, sharedBefore, "shared categories");
  });

  test("a user cannot delete shared categories or rows of others directly", async () => {
    const remove = (path) => httpJson(`${SUPABASE_URL}/rest/v1/${path}`, { method: "DELETE", headers: userHeaders(userA.accessToken) });
    await remove("categories?user_id=is.null");
    await remove(`categories?user_id=eq.${userB.userId}`);
    await remove(`sync_events?user_id=eq.${userB.userId}`);
    assertEqual((await service("GET", "categories?user_id=is.null&select=id")).length, sharedBefore, "shared categories");
    assertEqual(await countRows(tables, userB), beforeB, "rows of B");
  });

  test("running it again with nothing left succeeds", async () => {
    assert((await callRpc(userA.accessToken, "delete_my_financial_data", {})).ok, "expected success");
  });

  let failed = 0;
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
  console.error("Delete data suite crashed:", error);
  process.exit(1);
});

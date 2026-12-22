-- "Excluir dados" on the profile: removes everything financial the signed-in user has, and keeps
-- the account itself (login, profile row, name and avatar) and the shared categories.
begin;

-- The function runs as the caller, so the two tables the app never deleted from need the
-- permission. Row-level security still limits both to the user's own rows.
grant delete on public.categories to authenticated;
grant delete on public.sync_events to authenticated;

drop policy if exists sync_events_owner_delete on public.sync_events;
create policy sync_events_owner_delete on public.sync_events
  for delete to authenticated
  using (user_id = auth.uid());

create or replace function public.delete_my_financial_data()
returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
begin
  if v_user_id is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;

  -- Children first: entries, templates and rules restrict the deletion of their category.
  delete from public.reconciliation_matches where user_id = v_user_id;
  delete from public.planned_entries where user_id = v_user_id;
  delete from public.planning_templates where user_id = v_user_id;
  delete from public.imported_transactions where user_id = v_user_id;
  delete from public.statement_import_batches where user_id = v_user_id;
  delete from public.user_category_rules where user_id = v_user_id;
  delete from public.month_snapshots where user_id = v_user_id;
  delete from public.month_opening_balances where user_id = v_user_id;
  delete from public.wallet_settings where user_id = v_user_id;
  delete from public.sync_events where user_id = v_user_id;
  delete from public.financial_accounts where user_id = v_user_id;
  delete from public.financial_connections where user_id = v_user_id;
  delete from public.categories where user_id = v_user_id and parent_id is not null;
  delete from public.categories where user_id = v_user_id;
end;
$$;

revoke execute on function public.delete_my_financial_data() from public, anon;
grant execute on function public.delete_my_financial_data() to authenticated;

commit;

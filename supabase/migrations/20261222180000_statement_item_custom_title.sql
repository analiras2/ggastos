-- Lets the person rename a statement item. The bank's own description stays untouched, because the
-- category rules and the re-import match on it. The import never sends this column, so importing
-- the same file again keeps the title.
alter table public.imported_transactions
  add column if not exists custom_title text;

comment on column public.imported_transactions.custom_title is
  'Title given by the user. Null means the item shows the merchant name or the bank description.';

-- Same function as before; only the title of the imported rows changes.
create or replace function public.get_month_transactions(p_month text)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_items jsonb;
  v_last_import_at timestamptz;
begin
  if v_user_id is null then
    raise exception 'authentication required';
  end if;

  if p_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then
    raise exception 'invalid month format: %', p_month;
  end if;

  with planned_rows as (
    select
      planned_entry.id,
      'PLANNED' as source,
      coalesce(nullif(trim(planned_entry.title), ''), category.name) as title,
      planned_entry.category_id,
      category.code as category_code,
      category.name as category_name,
      planned_entry.impact_type::text as impact_type,
      planned_entry.amount_cents,
      coalesce(planned_entry.due_date, matched.posted_at::date) as entry_date,
      planned_entry.status = 'RECONCILED' as is_settled,
      planned_entry.created_at
    from public.planned_entries as planned_entry
    join public.categories as category on category.id = planned_entry.category_id
    left join lateral (
      select transaction.posted_at
      from public.reconciliation_matches as reconciliation_match
      join public.imported_transactions as transaction
        on transaction.id = reconciliation_match.imported_transaction_id
      where reconciliation_match.planned_entry_id = planned_entry.id
        and reconciliation_match.status in ('AUTO_MATCHED', 'MANUAL_MATCHED')
      order by transaction.posted_at
      limit 1
    ) as matched on true
    where planned_entry.user_id = v_user_id
      and planned_entry.month = p_month
      and planned_entry.status <> 'CANCELLED'
      and planned_entry.impact_type <> 'TRANSFER'
  ),
  imported_rows as (
    select
      transaction.id,
      'IMPORTED' as source,
      coalesce(
        nullif(trim(transaction.custom_title), ''),
        nullif(trim(transaction.merchant_name), ''),
        transaction.description
      ) as title,
      transaction.internal_category_id as category_id,
      category.code as category_code,
      category.name as category_name,
      transaction.impact_type::text as impact_type,
      case
        when transaction.impact_type = 'INCOME' and transaction.direction = 'DEBIT' then -transaction.amount_cents
        when transaction.impact_type in ('EXPENSE', 'INVESTMENT') and transaction.direction = 'CREDIT' then -transaction.amount_cents
        else transaction.amount_cents
      end as amount_cents,
      transaction.posted_at::date as entry_date,
      true as is_settled,
      transaction.created_at
    from public.imported_transactions as transaction
    left join public.categories as category on category.id = transaction.internal_category_id
    where transaction.user_id = v_user_id
      and transaction.competency_month = p_month
      and transaction.deleted_at is null
      and transaction.is_hidden_from_budget = false
      and transaction.is_internal_transfer = false
      and transaction.impact_type <> 'TRANSFER'
      and not exists (
        select 1
        from public.reconciliation_matches as reconciliation_match
        where reconciliation_match.imported_transaction_id = transaction.id
          and reconciliation_match.status in ('AUTO_MATCHED', 'MANUAL_MATCHED')
      )
  ),
  all_rows as (
    select * from planned_rows
    union all
    select * from imported_rows
  )
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', id,
        'source', source,
        'title', title,
        'categoryId', category_id,
        'categoryCode', category_code,
        'categoryName', category_name,
        'impactType', impact_type,
        'amountCents', amount_cents,
        'date', entry_date,
        'isSettled', is_settled
      )
      order by entry_date desc nulls last, created_at desc
    ),
    '[]'::jsonb
  )
  into v_items
  from all_rows;

  select max(created_at)
  into v_last_import_at
  from public.imported_transactions
  where user_id = v_user_id
    and deleted_at is null;

  return jsonb_build_object(
    'month', p_month,
    'items', v_items,
    'lastImportAt', v_last_import_at
  );
end;
$$;

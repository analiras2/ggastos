-- The category's analysis screen (Total, Mês, Ano): what was settled and what is pending in each
-- month, the month's overall totals to compare with, and the entries that weigh the most.
-- Same rules as the month dashboard: a reconciled purchase counts once, by its transaction, and a
-- refund reduces the total.
begin;

create or replace function public.get_category_analysis(
  p_category_id uuid,
  p_impact_type text,
  p_month text
)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  c_top_entries constant integer := 5;
  v_user_id uuid := auth.uid();
  v_year text := left(p_month, 4);
  v_months jsonb;
  v_top_entries jsonb;
begin
  if v_user_id is null then
    raise exception 'authentication required';
  end if;

  if p_month is null or p_month !~ '^[0-9]{4}-(0[1-9]|1[0-2])$' then
    raise exception 'invalid month format: %', p_month;
  end if;

  if p_impact_type is null or p_impact_type not in ('EXPENSE', 'INCOME', 'INVESTMENT') then
    raise exception 'invalid impact type: %', p_impact_type;
  end if;

  with movements as (
    select
      transaction.competency_month as month,
      transaction.impact_type::text as impact_type,
      coalesce(transaction.internal_category_id, matched.category_id) as category_id,
      coalesce(
        nullif(trim(transaction.custom_title), ''),
        nullif(trim(transaction.merchant_name), ''),
        transaction.description
      ) as title,
      case
        when transaction.impact_type = 'INCOME' and transaction.direction = 'DEBIT' then -transaction.amount_cents
        when transaction.impact_type <> 'INCOME' and transaction.direction = 'CREDIT' then -transaction.amount_cents
        else transaction.amount_cents
      end as amount_cents,
      true as is_settled
    from public.imported_transactions as transaction
    left join lateral (
      select planned_entry.category_id
      from public.reconciliation_matches as reconciliation_match
      join public.planned_entries as planned_entry on planned_entry.id = reconciliation_match.planned_entry_id
      where reconciliation_match.imported_transaction_id = transaction.id
        and reconciliation_match.status in ('AUTO_MATCHED', 'MANUAL_MATCHED')
      limit 1
    ) as matched on true
    where transaction.user_id = v_user_id
      and transaction.competency_month <= v_year || '-12'
      and transaction.deleted_at is null
      and transaction.is_hidden_from_budget = false
      and transaction.is_internal_transfer = false
      and transaction.impact_type <> 'TRANSFER'

    union all

    select
      planned_entry.month,
      planned_entry.impact_type::text,
      planned_entry.category_id,
      coalesce(nullif(trim(planned_entry.title), ''), category.name),
      planned_entry.amount_cents,
      planned_entry.status = 'RECONCILED'
    from public.planned_entries as planned_entry
    join public.categories as category on category.id = planned_entry.category_id
    where planned_entry.user_id = v_user_id
      and planned_entry.month <= v_year || '-12'
      and planned_entry.status <> 'CANCELLED'
      and planned_entry.impact_type <> 'TRANSFER'
      and not (
        planned_entry.status = 'RECONCILED'
        and exists (
          select 1
          from public.reconciliation_matches as reconciliation_match
          join public.imported_transactions as transaction
            on transaction.id = reconciliation_match.imported_transaction_id
          where reconciliation_match.planned_entry_id = planned_entry.id
            and reconciliation_match.status in ('AUTO_MATCHED', 'MANUAL_MATCHED')
            and transaction.deleted_at is null
            and transaction.is_hidden_from_budget = false
            and transaction.is_internal_transfer = false
            and transaction.impact_type <> 'TRANSFER'
        )
      )
  ),
  month_rows as (
    select
      month,
      coalesce(sum(amount_cents) filter (
        where is_settled and category_id = p_category_id and impact_type = p_impact_type
      ), 0) as settled_cents,
      coalesce(sum(amount_cents) filter (
        where not is_settled and category_id = p_category_id and impact_type = p_impact_type
      ), 0) as pending_cents,
      coalesce(sum(amount_cents) filter (where is_settled and impact_type = 'EXPENSE'), 0) as expense_cents,
      coalesce(sum(amount_cents) filter (where is_settled and impact_type = 'INCOME'), 0) as income_cents,
      coalesce(sum(amount_cents) filter (where is_settled and impact_type = 'INVESTMENT'), 0) as investment_cents
    from movements
    group by month
  ),
  -- "Curso 1/3" and "Curso 2/3" are the same purchase.
  category_entries as (
    select
      month,
      regexp_replace(trim(title), '\s+\d{1,2}/\d{1,2}$', '') as title,
      amount_cents
    from movements
    where is_settled
      and category_id = p_category_id
      and impact_type = p_impact_type
  ),
  scoped_entries as (
    select 'total' as scope, title, amount_cents from category_entries where month <= p_month
    union all
    select 'month', title, amount_cents from category_entries where month = p_month
    union all
    select 'year', title, amount_cents from category_entries where left(month, 4) = v_year
  ),
  grouped_entries as (
    select
      scope,
      min(title) as title,
      sum(amount_cents) as amount_cents,
      count(*) filter (where amount_cents > 0) as entry_count
    from scoped_entries
    group by scope, lower(title)
    having sum(amount_cents) > 0
  ),
  -- Both orders are needed: the month ranks by how many times, the others by how much.
  ranked_entries as (
    select
      *,
      row_number() over (partition by scope order by amount_cents desc, title) as amount_rank,
      row_number() over (partition by scope order by entry_count desc, amount_cents desc, title) as count_rank
    from grouped_entries
  )
  select
    (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'month', month,
          'settledCents', settled_cents,
          'pendingCents', pending_cents,
          'expenseCents', expense_cents,
          'incomeCents', income_cents,
          'investmentCents', investment_cents
        )
        order by month
      ), '[]'::jsonb)
      from month_rows
    ),
    (
      select coalesce(jsonb_agg(
        jsonb_build_object(
          'scope', scope,
          'title', title,
          'amountCents', amount_cents,
          'entryCount', entry_count,
          'amountRank', amount_rank,
          'countRank', count_rank
        )
        order by scope, amount_rank
      ), '[]'::jsonb)
      from ranked_entries
      where amount_rank <= c_top_entries
        or count_rank <= c_top_entries
    )
  into v_months, v_top_entries;

  return jsonb_build_object('month', p_month, 'months', v_months, 'topEntries', v_top_entries);
end;
$$;

revoke all on function public.get_category_analysis(uuid, text, text) from public, anon;
grant execute on function public.get_category_analysis(uuid, text, text) to authenticated;

commit;

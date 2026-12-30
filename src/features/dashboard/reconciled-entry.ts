type MatchedPlannedRow = {
  status: string;
  reconciliation_matches: { imported_transaction_id: string; status: string }[];
};

const ACTIVE_MATCH_STATUSES = ['AUTO_MATCHED', 'MANUAL_MATCHED'];

// A reconciled entry and its transaction are one movement: list only the transaction, which has the
// amount really paid. When it sits in another category or month, the planned entry stays.
export function isShownByItsTransaction(row: MatchedPlannedRow, listedTransactionIds: Set<string>): boolean {
  return (
    row.status === 'RECONCILED' &&
    row.reconciliation_matches.some(
      (match) => ACTIVE_MATCH_STATUSES.includes(match.status) && listedTransactionIds.has(match.imported_transaction_id)
    )
  );
}

import type { DetailLine, EditTarget } from '@/features/dashboard/format-item-details';
import type { DueStatus } from '@/features/dashboard/due-status';

// One entry of the category, planned or imported, both in the list and in its own details.
export type CategoryEntryView = {
  id: string;
  title: string;
  // "05/11/2026 · Parcela 2/6"
  dateLabel: string;
  due: DueStatus | null;
  amountLabel: string;
  amount: string;
  isSettled: boolean;
  statusLabel: string;
  // "Já paguei" while pending, "Desfazer" when it was confirmed by hand; null when it cannot change.
  statusAction: { label: string; isUndo: boolean } | null;
  tags: string[];
  // When it entered the app: typed in or imported.
  registered: DetailLine;
  details: DetailLine[];
  editTarget: EditTarget;
};

export type CategoryEntrySection = {
  title: string;
  totalLabel: string;
  items: CategoryEntryView[];
};

export type CategoryDetailsView = {
  // Pending first, then settled; a group without entries is left out.
  sections: CategoryEntrySection[];
};

import type { WalletSheetMode } from '@/features/wallet';
import type { CategoryBudget, DashboardData } from '@/features/dashboard/dashboard-data';
import type { UncategorizedSummary } from '@/features/dashboard/uncategorized';
import type { CategoryDetailsView, CategoryEntryView } from '@/features/dashboard/category-details-view';
import type { EditTarget } from '@/features/dashboard/format-item-details';
import type { CategoryEditor } from '@/features/categories';
import type { AnalysedCategory } from '@/features/category-analysis';

export type BannerState = 'ok' | 'pending' | 'error';

export type DetailsCategory = { name: string; typeLabel: string; icon: string; color: string };

export interface CategoryDetailsPanel {
  // Null while no category is open.
  category: DetailsCategory | null;
  isLoading: boolean;
  isError: boolean;
  details: CategoryDetailsView | null;
  categoryEditor: CategoryEditor;
  // Left out for the default categories, which cannot be edited.
  onEditCategory?: () => void;
  // Null while the analysis is closed.
  analysedCategory: AnalysedCategory | null;
  // Left out where there is nothing to analyse, such as the entries without a category.
  onOpenAnalysis?: () => void;
  onCloseAnalysis: () => void;
  selectedEntry: CategoryEntryView | null;
  editTarget: EditTarget | null;
  isEntryBusy: boolean;
  onSelectEntry: (entryId: string) => void;
  onChangeEntryStatus: (entryId: string, isUndo: boolean) => void;
  onCloseEntry: () => void;
  onEditEntry: () => void;
  onCloseEdit: () => void;
  onRemoveEntry: () => void;
}

export interface DashboardViewModel {
  data: DashboardData;
  wallet: {
    value: string;
    balanceCents: number;
    isNegative: boolean;
    isConfigured: boolean;
    isLoading: boolean;
  };
  walletSheetMode: WalletSheetMode | null;
  handleOpenWalletSheet: () => void;
  handleCloseWalletSheet: () => void;
  handleRequestCloseMonth: () => void;
  handleWalletSheetDone: () => void;
  loadStatus: 'loading' | 'error' | 'ready';
  canCloseMonth: boolean;
  categoryDetails: CategoryDetailsPanel;
  isSearchVisible: boolean;
  handleOpenSearch: () => void;
  handleCloseSearch: () => void;
  handleSelectSearchCategory: (categoryId: string) => void;
  isAddPlanVisible: boolean;
  isStatementImportVisible: boolean;
  monthKey: string;
  isCurrentMonth: boolean;
  isMonthClosed: boolean;
  isClosingMonth: boolean;
  closeMonthBanner: { state: BannerState; message: string } | null;
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  handleGoToCurrentMonth: () => void;
  handleSelectMonth: (monthKey: string) => void;
  handleOpenCategory: (category: CategoryBudget) => void;
  uncategorized: UncategorizedSummary | null;
  handleOpenUncategorized: () => void;
  handleCloseCategoryDetails: () => void;
  handleAddPlan: () => void;
  handleCloseAddPlan: () => void;
  handleOpenStatementImport: () => void;
  handleCloseStatementImport: () => void;
  handleCloseMonth: () => void;
}

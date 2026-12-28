import { useCallback, useState } from 'react';

// Which of the month tab's full-screen sheets is open. Pure UI state, no data.
export function useDashboardSheets() {
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isAddPlanVisible, setIsAddPlanVisible] = useState(false);
  const [isStatementImportVisible, setIsStatementImportVisible] = useState(false);

  const handleOpenSearch = useCallback(() => setIsSearchVisible(true), []);
  const handleCloseSearch = useCallback(() => setIsSearchVisible(false), []);
  const handleAddPlan = useCallback(() => setIsAddPlanVisible(true), []);
  const handleCloseAddPlan = useCallback(() => setIsAddPlanVisible(false), []);
  const handleOpenStatementImport = useCallback(() => setIsStatementImportVisible(true), []);
  const handleCloseStatementImport = useCallback(() => setIsStatementImportVisible(false), []);

  return {
    isSearchVisible,
    isAddPlanVisible,
    isStatementImportVisible,
    handleOpenSearch,
    handleCloseSearch,
    handleAddPlan,
    handleCloseAddPlan,
    handleOpenStatementImport,
    handleCloseStatementImport,
  };
}

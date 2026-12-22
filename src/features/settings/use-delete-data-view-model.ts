import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { requireSupabase } from '@/shared/lib/supabase/require-supabase';
import { isDeletionConfirmed } from '@/features/settings/delete-confirmation';

async function deleteMyFinancialData(): Promise<void> {
  const { error } = await requireSupabase().rpc('delete_my_financial_data');
  if (error) {
    throw error;
  }
}

// Deletes the person's financial data once they type the confirmation word.
export function useDeleteDataViewModel() {
  const queryClient = useQueryClient();
  const [typedText, setTypedText] = useState('');
  const { mutate, isPending, isError, isSuccess } = useMutation({
    mutationFn: deleteMyFinancialData,
    // Everything on screen came from the deleted data, so every query reloads.
    onSuccess: () => queryClient.invalidateQueries(),
  });
  const canDelete = isDeletionConfirmed(typedText) && !isPending;

  const handleDelete = useCallback(() => {
    if (canDelete) {
      mutate();
    }
  }, [canDelete, mutate]);

  return {
    typedText,
    setTypedText,
    canDelete,
    isDeleting: isPending,
    isDone: isSuccess,
    errorMessage: isError ? 'Não foi possível excluir os dados. Nada foi apagado. Tente de novo.' : null,
    handleDelete,
  };
}

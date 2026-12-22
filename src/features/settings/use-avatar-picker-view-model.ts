import { useCallback, useState } from 'react';

import { updateAvatar } from '@/features/auth';

// The avatar chosen in the picker; it is only saved when the person confirms.
export function useAvatarPickerViewModel(currentAvatarId: string | null, onSaved: () => void) {
  const [selectedId, setSelectedId] = useState(currentAvatarId);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSave = useCallback(async () => {
    if (!selectedId) {
      return;
    }
    if (selectedId === currentAvatarId) {
      onSaved();
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);
    try {
      await updateAvatar(selectedId);
      onSaved();
    } catch {
      setErrorMessage('Não foi possível salvar o avatar. Tente de novo.');
    } finally {
      setIsSaving(false);
    }
  }, [currentAvatarId, onSaved, selectedId]);

  return { selectedId, setSelectedId, isSaving, errorMessage, canSave: selectedId !== null && !isSaving, handleSave };
}

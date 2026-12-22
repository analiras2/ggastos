// Word the person types to confirm that all their data goes away.
export const DELETE_CONFIRMATION_WORD = 'EXCLUIR';

export function isDeletionConfirmed(typedText: string): boolean {
  return typedText.trim().toUpperCase() === DELETE_CONFIRMATION_WORD;
}

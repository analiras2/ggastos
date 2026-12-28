// Opens the browser file dialog and resolves with the chosen files, or an empty list if the user cancels.
export function pickFiles(accept: string[]): Promise<File[]> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept.join(',');
    input.multiple = true;

    input.addEventListener('change', () => resolve([...(input.files ?? [])]), { once: true });
    input.addEventListener('cancel', () => resolve([]), { once: true });

    input.click();
  });
}

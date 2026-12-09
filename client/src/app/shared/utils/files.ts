const fileKey = (file: File) => `${file.name}|${file.size}|${file.lastModified}`;

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} Б`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} КБ`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} МБ`;
}

export function mergeFiles(current: File[], incoming: FileList | File[] | null): File[] {
  if (!incoming || incoming.length === 0) return current;
  const known = new Set(current.map(fileKey));
  const added = Array.from(incoming).filter((file) => !known.has(fileKey(file)));
  return added.length ? [...current, ...added] : current;
}

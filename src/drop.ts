// Deep enough for the settings file when the whole folder of the game is dropped.
const depth = 4

async function walk(entry: FileSystemEntry, level: number): Promise<File[]> {
  if (entry.isFile)
    return new Promise((done) =>
      (entry as FileSystemFileEntry).file(
        (file) => done([file]),
        () => done([]),
      ),
    )
  if (level === depth) return []
  const reader = (entry as FileSystemDirectoryEntry).createReader()
  const found: File[] = []
  // One call returns a part of a long folder, an empty answer ends it.
  for (;;) {
    const entries = await new Promise<FileSystemEntry[]>((done) =>
      reader.readEntries(done, () => done([])),
    )
    if (!entries.length) return found
    for (const next of entries) found.push(...(await walk(next, level + 1)))
  }
}
// Files from a drop, including the contents of folders.
export async function collect(data: DataTransfer): Promise<File[]> {
  // The list is empty after the event, so every entry is taken at once.
  const entries = Array.from(data.items, (item) => item.webkitGetAsEntry()).filter((e) => e !== null)
  if (!entries.length) return Array.from(data.files)
  return (await Promise.all(entries.map((entry) => walk(entry, 0)))).flat()
}

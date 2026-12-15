// Serialise writes per editor so a slower save cannot overwrite a later edit.
export function createSaveQueue(saved: string) {
  let tail = Promise.resolve();
  let generation = 0;
  return {
    reset(content: string) {
      saved = content;
      generation++;
    },
    save(content: string, write: (value: string) => Promise<boolean>) {
      const version = generation;
      tail = tail.then(async () => {
        if (version !== generation || saved === content) return;
        if ((await write(content)) && version === generation) saved = content;
      });
      return tail;
    },
  };
}

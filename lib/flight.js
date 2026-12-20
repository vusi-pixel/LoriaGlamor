// Remembers which tile was clicked, so the product page can grow out of it.
let last = null;
export const takeOff = (id, el) => {
  last = { id, rect: el.getBoundingClientRect(), at: performance.now() };
};
export const landing = (id) => (last?.id === id && performance.now() - last.at < 4000 ? last.rect : null);

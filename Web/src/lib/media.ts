export function responsive(src?: string) {
  if (!src?.startsWith('/media/') || src.endsWith('.jpg')) return {};
  return {
    srcSet: src + '?size=640 640w, ' + src + ' 1920w',
    sizes: '(max-width: 640px) 100vw, 65vw',
  };
}

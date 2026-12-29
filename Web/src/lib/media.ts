export function responsive(src?: string) {
  if (!src?.startsWith('/media/')) return {};
  return {
    srcSet: src + '?size=640 640w, ' + src + ' 1920w',
    sizes: '(max-width: 640px) 100vw, 65vw',
  };
}

/** Resolve a public asset path against Vite's configured base (GitHub Pages safe). */
export function asset(path: string): string {
  const clean = path.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${clean}`;
}

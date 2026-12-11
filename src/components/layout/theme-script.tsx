export const THEME_STORAGE_KEY = 'theme'

// Runs in <head> before the first paint: applies `.dark` from the stored choice,
// or from `prefers-color-scheme` when nothing is stored, so the wrong theme never flashes.
const script = `(function () {
  try {
    var stored = localStorage.getItem('${THEME_STORAGE_KEY}');
    var dark = stored === 'dark' ||
      (stored !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', dark);
  } catch (e) {}
})();`

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />
}

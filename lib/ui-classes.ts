// Class names that change while a page is open. The React pages (components/nav.tsx, components/ui-client.tsx)
// and the homepage's script (lib/home/main.ts) share them, so the header, the menu and the toast look the
// same everywhere.
export const HEADER_SOLID = 'border-line bg-paper sm:bg-paper/90 sm:backdrop-blur-md';
export const HEADER_CLEAR = 'border-transparent';
export const MENU_OPEN = 'grid-rows-[1fr] opacity-100';
export const MENU_SHUT = 'grid-rows-[0fr] opacity-0';
export const MENU_ICON_OPEN = 'M3 3l10 10M13 3 3 13';
export const MENU_ICON_SHUT = 'M2 5h12M2 11h12';
export const TOAST_SHOWN = 'translate-y-0 opacity-100';
export const TOAST_HIDDEN = 'translate-y-2.5 opacity-0';

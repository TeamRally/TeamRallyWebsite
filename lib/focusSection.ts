// Moves focus to a section's heading after scrolling to it, so keyboard and screen reader
// users carry on from there instead of from the link they used.
export function focusSection(section: HTMLElement) {
  const target = section.querySelector<HTMLElement>('h1, h2') ?? section;
  target.tabIndex = -1;
  target.focus({ preventScroll: true });
}

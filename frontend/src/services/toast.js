export function toast(message, duration = 3000) {
  window.dispatchEvent(new CustomEvent("toast", { detail: { message, duration } }));
}

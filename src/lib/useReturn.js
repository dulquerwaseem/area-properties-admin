import { useEffect } from "react";

// On the phone the app stays open in the background for days and has no refresh button.
// Calls onReturn when it comes back after a minute or more.
export function useReturn(onReturn) {
  useEffect(() => {
    let left = 0;
    function handleChange() {
      if (document.visibilityState === "hidden") {
        left = Date.now();
      } else if (left && Date.now() - left > 60000) {
        left = 0;
        onReturn();
      }
    }
    document.addEventListener("visibilitychange", handleChange);
    return () => document.removeEventListener("visibilitychange", handleChange);
  }, [onReturn]);
}

export async function hasNewVersion() {
  const running = document.querySelector('script[type="module"][src^="/assets/"]')?.getAttribute("src");
  try {
    const page = await (await fetch("/", { cache: "no-store" })).text();
    return Boolean(running) && page.includes('src="/assets/') && !page.includes(running);
  } catch {
    return false; // no internet right now
  }
}

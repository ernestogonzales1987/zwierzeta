// Geolokalizacja z przeglądarki odwiedzającego (ipwho.is widzi jego prawdziwe IP).
// Fallback w razie blokady (adblock itp.): puste wartości — backend zrobi lookup serwerowy.
export const getVisitorGeo = async () => {
  try {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 2500);
    const r = await fetch("https://ipwho.is/", { signal: ctrl.signal });
    clearTimeout(timeout);
    const d = await r.json();
    if (d && d.success !== false) {
      return { city: d.city || "", country: d.country || "" };
    }
  } catch {}
  return { city: "", country: "" };
};

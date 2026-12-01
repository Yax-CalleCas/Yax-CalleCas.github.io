/**
 * Código de la cuenta de GoatCounter para el contador del navegador.
 * Se define en el entorno como PUBLIC_GOATCOUNTER_CODE. Sin él no se mide nada.
 */
export function goatCounterCode(): string | null {
  const code = (import.meta.env.PUBLIC_GOATCOUNTER_CODE || '').trim();
  if (!code || !/^[a-z0-9-]+$/i.test(code)) return null;
  // En desarrollo no se cuentan las visitas locales.
  if (import.meta.env.DEV) return null;
  return code;
}

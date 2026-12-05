/**
 * Configuración y validación del token live de GoatCounter.
 * - Lee PUBLIC_GOATCOUNTER_LIVE_TOKEN e import.meta.env.PUBLIC_GOATCOUNTER_CODE.
 * - Valida formato y devuelve { base, token } o null.
 * - El build NUNCA falla si falta el token (devuelve null).
 * - En DEV permite la variable sin registrar nada en GoatCounter.
 */

// Función para compatibilidad con Base.astro: devuelve el código si está disponible.
export function goatCounterCode(): string {
  const code = (import.meta.env.PUBLIC_GOATCOUNTER_CODE || '').trim();
  return code || '';
}

// Configuración live: si el token está disponible, devuelve { base, token }.
// Si no, devuelve null (el build sigue funcionando normalmente).
export function liveVisitsConfig(): { base: string; token: string } | null {
  const code = (import.meta.env.PUBLIC_GOATCOUNTER_CODE || '').trim();
  const token = (import.meta.env.PUBLIC_GOATCOUNTER_LIVE_TOKEN || '').trim();

  // Si faltan las dos variables, devuelve null (el build sigue funcionando).
  if (!code || !token) return null;

  // Valida el token: solo alfanumérico, guiones y bajos, 20-80 chars.
  if (!/^[A-Za-z0-9_-]{20,80}$/.test(token)) return null;

  // Valida el código: patrón típico de GoatCounter.
  if (!/^[a-zA-Z0-9_-]+$/.test(code)) return null;

  const base = `https://${code}.goatcounter.com/api/v0`;
  return { base, token };
}

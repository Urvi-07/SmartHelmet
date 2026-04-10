const DEFAULT_ESP8266_IP = '172.20.10.4';

function toCsv(values) {
  return (values || [])
    .map(v => String(v ?? '').trim())
    .filter(Boolean)
    .join(',');
}

function normalizeEspHost(espIp) {
  return String(espIp || DEFAULT_ESP8266_IP)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/g, '');
}

export function buildEspLocationUrl({
  espIp = DEFAULT_ESP8266_IP,
  latitude,
  longitude,
  contacts = [],
}) {
  const host = normalizeEspHost(espIp);
  const lat = encodeURIComponent(String(latitude));
  const lon = encodeURIComponent(String(longitude));
  const names = encodeURIComponent(toCsv(contacts.map(c => c?.name)));
  const phonenos = encodeURIComponent(toCsv(contacts.map(c => c?.phone)));
  const emails = encodeURIComponent(toCsv(contacts.map(c => c?.email)));
  const relationships = encodeURIComponent(toCsv(contacts.map(c => c?.relationship)));

  return `http://${host}/location?lat=${lat}&lon=${lon}&names=${names}&phonenos=${phonenos}&emails=${emails}&relationships=${relationships}`;
}

export async function sendEspLocationUpdate({
  espIp = DEFAULT_ESP8266_IP,
  latitude,
  longitude,
  contacts = [],
  timeoutMs = 4000,
}) {
  const url = buildEspLocationUrl({ espIp, latitude, longitude, contacts });
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      method: 'GET',
      signal: controller.signal,
    });

    return {
      ok: response.ok,
      status: response.status,
      url,
    };
  } catch (error) {
    return {
      ok: false,
      status: null,
      url,
      error: error.message,
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export { DEFAULT_ESP8266_IP };
export async function getApiErrorMessage(response, fallback) {
  const data = await response.json().catch(() => ({}));
  const validationMessage = Object.values(data.errors || {})
    .flat()
    .find(message => typeof message === 'string' && message.length > 0);

  return data.error || data.message || validationMessage || data.title || fallback;
}

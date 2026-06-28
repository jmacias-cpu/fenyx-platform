export function normalizePhoneForWhatsApp(phone: string) {
  return phone.replace("+", "").replace(/\s/g, "").replace("-", "");
}

export function buildWhatsAppWebUrl(phone: string, message: string) {
  const normalizedPhone = normalizePhoneForWhatsApp(phone);
  return `https://web.whatsapp.com/send?phone=${normalizedPhone}&text=${encodeURIComponent(message)}`;
}

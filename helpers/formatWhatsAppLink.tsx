/**
 * Formata um número de telefone e gera um link WhatsApp
 * @param phone - Número de telefone com ou sem formatação
 * @param defaultMessage - Mensagem padrão (opcional)
 * @returns URL do WhatsApp formatada ou null se telefone inválido
 */
export const formatWhatsAppLink = (
  phone: string | undefined,
  defaultMessage?: string,
): string | null => {
  if (!phone) return null;

  // Remove todos os caracteres não numéricos
  const phoneClean = phone.replace(/\D/g, "");

  // Se não tiver caracteres numéricos, retorna null
  if (!phoneClean) return null;

  // Se não começar com 55 (código Brasil), adiciona
  const phoneWithCountryCode = phoneClean.startsWith("55")
    ? phoneClean
    : `55${phoneClean}`;

  // Constrói a URL do WhatsApp
  const baseUrl = `https://wa.me/${phoneWithCountryCode}`;

  if (defaultMessage) {
    return `${baseUrl}?text=${encodeURIComponent(defaultMessage)}`;
  }

  return baseUrl;
};
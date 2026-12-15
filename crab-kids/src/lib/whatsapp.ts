import { siteConfig } from "@/config/site";

// Builds a WhatsApp link with the shoe and size pre-filled.
export function buildWhatsAppLink(shoeName: string, size?: number | string) {
  const sizePart = size ? ", size " + size : "";
  const message =
    "Hi " + siteConfig.name + ", I'd like to order: " + shoeName + sizePart + ".";
  return (
    "https://wa.me/" + siteConfig.whatsappNumber + "?text=" + encodeURIComponent(message)
  );
}

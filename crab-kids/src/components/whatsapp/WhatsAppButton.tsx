import { buildWhatsAppLink } from "@/lib/whatsapp";

export function WhatsAppButton({
  shoeName,
  size,
}: {
  shoeName: string;
  size?: number | string;
}) {
  return (
    <a
      href={buildWhatsAppLink(shoeName, size)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
    >
      Order on WhatsApp
    </a>
  );
}

// Change business details here and the whole site updates.
export const siteConfig = {
  name: "Crab Kids",
  tagline: "School shoes built for active kids",
  phone: "+254700000000",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "254700000000", // no "+" or spaces
  location: "Your shop address here",
  hours: "Mon-Sat, 8:00 AM - 6:00 PM",
  deliveryAreas: ["Your town here"],
  currency: "KES",
};

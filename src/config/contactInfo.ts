export const CONTACT = {
  founder: "Hassan Asghar",
  email: "hassanasghar7868686@gmail.com",
  phones: [
    { display: "00923451098607", wa: "923451098607" },
    { display: "00923497726469", wa: "923497726469" },
  ],
} as const;

/** Deploy ke din asli date daalo. Legal pages isi se "Last updated" dikhate hain. */
export const LEGAL_UPDATED = { iso: "2025-06-01", label: "1 June 2025" } as const;

export function waLink(wa: string, text?: string): string {
  return `https://wa.me/${wa}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Who a personalised invitation is addressed to. Older guest records default to one person. */
export type GuestAudience = "individual" | "couple" | "family";

export const guestAudienceOptions: { value: GuestAudience; label: string }[] = [
  { value: "individual", label: "You" },
  { value: "couple", label: "Both of you" },
  { value: "family", label: "You & your family" },
];

export function normalizeGuestAudience(value: unknown): GuestAudience {
  return value === "couple" || value === "family" ? value : "individual";
}

export function guestAudiencePhrase(value: unknown): string {
  const audience = normalizeGuestAudience(value);
  return audience === "couple" ? "you both" : audience === "family" ? "you and your family" : "you";
}

export function guestInvitationSentence(value: unknown): string {
  return `We warmly invite ${guestAudiencePhrase(value)} to celebrate this special occasion with us.`;
}

export function invitationGuestLink(
  base: string,
  guestName: string,
  audience: unknown,
  guestId?: number,
  rsvpToken?: string,
): string {
  const separator = base.includes("?") ? "&" : "?";
  const capability = typeof guestId === "number" && Number.isSafeInteger(guestId) && guestId > 0 && rsvpToken
    ? `&guestId=${guestId}&rsvpToken=${encodeURIComponent(rsvpToken)}`
    : "";
  return `${base}${separator}g=${encodeURIComponent(guestName)}&for=${normalizeGuestAudience(audience)}${capability}`;
}

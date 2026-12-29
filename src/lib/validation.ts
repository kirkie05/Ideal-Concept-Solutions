import { z } from "zod";

export const ENQUIRY_CATEGORIES = [
  "Installation",
  "Live Production",
  "Recording",
  "Mixing & Mastering",
  "Consultancy",
  "Training",
  "Products",
  "Partnership",
  "Other",
] as const;

export const COLLABORATION_TYPES = [
  "Product Demonstration",
  "Educational Content",
  "Launch or Workshop",
  "Sponsored Learning",
  "Product Evaluation",
  "Other",
] as const;

export const ENQUIRY_STATUSES = [
  "NEW",
  "ASSIGNED",
  "IN_PROGRESS",
  "AWAITING_CLIENT",
  "CLOSED_WON",
  "CLOSED_LOST",
  "SPAM",
] as const;

export const enquirySchema = z.object({
  dedupKey: z.string().trim().max(120).optional(),
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(120, "Your name is too long."),
  organisation: z.string().trim().max(160).optional().default(""),
  email: z
    .string()
    .trim()
    .min(1, "Enter a valid email address.")
    .max(254, "Enter a valid email address.")
    .email("Enter a valid email address."),
  phone: z.string().trim().max(40).optional().default(""),
  category: z
    .string()
    .trim()
    .min(1, "Select an enquiry type.")
    .refine(
      (val) =>
        (ENQUIRY_CATEGORIES as readonly string[]).includes(val),
      "Select an enquiry type."
    ),
  collaborationType: z.string().trim().max(80).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  proposedTiming: z.string().trim().max(120).optional().default(""),
  indicativeBudget: z.string().trim().max(120).optional().default(""),
  message: z
    .string()
    .trim()
    .min(1, "Tell us how we can help.")
    .max(5000, "Your message is too long. Please shorten it and try again."),
  sourceEntityType: z.string().trim().max(60).optional().default(""),
  sourceEntityId: z.string().trim().max(120).optional().default(""),
  websiteHoneypot: z.string().optional().default(""),
});

export const subscriberSchema = z.object({
  name: z.string().trim().max(120).optional().default(""),
  email: z
    .string()
    .trim()
    .min(1, "Enter a valid email address.")
    .max(254, "Enter a valid email address.")
    .email("Enter a valid email address."),
  consentAccepted: z.literal(true, {
    errorMap: () => ({
      message: "Please confirm you want to receive emails from ICS.",
    }),
  }),
  source: z.string().trim().max(80).optional().default("learning-list"),
  websiteHoneypot: z.string().optional().default(""),
});

export const releaseInterestSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120),
  email: z
    .string()
    .trim()
    .min(1, "Enter a valid email address.")
    .max(254)
    .email("Enter a valid email address."),
  sourceType: z.enum(["PRODUCT", "PROGRAMME", "EVENT"]),
  sourceSlug: z.string().trim().min(1).max(120),
  sourceTitle: z.string().trim().min(1).max(200),
  marketingOptIn: z.boolean().optional().default(false),
  websiteHoneypot: z.string().optional().default(""),
});

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isAllowedExternalUrl(
  urlStr: string,
  allowedHosts: string[] = ["selar.co", "selar.com"]
): { valid: boolean; host?: string; reason?: string } {
  if (!urlStr || !urlStr.trim()) {
    return { valid: false, reason: "Missing checkout URL." };
  }
  try {
    const parsed = new URL(urlStr.trim());
    if (parsed.protocol !== "https:") {
      return { valid: false, reason: "External links must use HTTPS." };
    }
    const host = parsed.hostname.toLowerCase();
    const isAllowed = allowedHosts.some(
      (allowed) =>
        host === allowed.toLowerCase() ||
        host.endsWith(`.${allowed.toLowerCase()}`)
    );
    if (!isAllowed) {
      return {
        valid: false,
        reason: `Host "${host}" is not in the approved sales providers allowlist.`,
      };
    }
    return { valid: true, host };
  } catch {
    return { valid: false, reason: "Enter a valid HTTPS URL." };
  }
}

export function safeJsonParse<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

export function escapeHtml(input: string): string {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const MAGIC_SIGNATURES: Record<string, (buf: Buffer) => boolean> = {
  "image/png": (b) =>
    b.length >= 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47,
  "image/jpeg": (b) =>
    b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  "image/webp": (b) =>
    b.length >= 12 &&
    b.subarray(0, 4).toString("ascii") === "RIFF" &&
    b.subarray(8, 12).toString("ascii") === "WEBP",
  "application/pdf": (b) =>
    b.length >= 4 && b.subarray(0, 4).toString("ascii") === "%PDF",
};

export function validateUploadFile(
  mimeType: string,
  buffer: Buffer
): { valid: boolean; reason?: string } {
  const checker = MAGIC_SIGNATURES[mimeType];
  if (!checker) {
    return {
      valid: false,
      reason:
        "Unsupported file type. Upload PNG, JPEG, WebP images or reviewed PDF files only.",
    };
  }
  const maxBytes =
    mimeType === "application/pdf" ? 25 * 1024 * 1024 : 10 * 1024 * 1024;
  if (buffer.length === 0 || buffer.length > maxBytes) {
    return {
      valid: false,
      reason:
        mimeType === "application/pdf"
          ? "PDF files must be under 25 MB."
          : "Image files must be under 10 MB.",
    };
  }
  if (!checker(buffer)) {
    return {
      valid: false,
      reason: "File signature does not match the declared file format.",
    };
  }
  return { valid: true };
}

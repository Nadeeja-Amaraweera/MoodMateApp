export const FEELINGS_MIN_LENGTH = 10;
export const FEELINGS_MAX_LENGTH = 300;

export type FeelingsValidation =
    | { valid: true }
    | { valid: false; reason: "empty" | "too-short" | "too-long" };

export function validateFeelings(text: string): FeelingsValidation {

    const trimmed = text.trim();

    if (trimmed.length === 0) {
        return { valid: false, reason: "empty" }
    }

    if (trimmed.length < FEELINGS_MIN_LENGTH) {
        return { valid: false, reason: "too-short" }
    }

    if (trimmed.length > FEELINGS_MAX_LENGTH) {
        return { valid: false, reason: "too-long" }
    }
    return { valid: true }
}

export function getFeelingsErrorMessage(
    validation: FeelingsValidation
): string | null {
    if (validation.valid) return null;
    switch (validation.reason) {
        case "empty":
            return "Please describe how you're feeling.";
        case "too-short":
            return `Tell us a bit more (at least ${FEELINGS_MIN_LENGTH} characters).`;
        case "too-long":
            return `Keep it under ${FEELINGS_MAX_LENGTH} characters.`;
    }
}
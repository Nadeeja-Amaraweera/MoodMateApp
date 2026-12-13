import { auth } from "@/services/firebase/config";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  updatePassword,
  User,
} from "firebase/auth";

export type ChangePasswordResult =
  | { ok: true }
  | { ok: false; code: string; message: string };

export function hasEmailPasswordProvider(user: User | null): boolean {
  if (!user) return false;
  return user.providerData.some((provider) => provider.providerId === "password");
}

function mapChangePasswordError(code: string): string {
  switch (code) {
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Current password is incorrect.";
    case "auth/weak-password":
      return "New password is too weak. Use at least 6 characters.";
    case "auth/requires-recent-login":
      return "For your security, please sign out and sign in again before changing your password.";
    case "auth/user-not-found":
      return "Account is unavailable. Please sign in again.";
    case "auth/too-many-requests":
      return "Too many attempts. Please try again in a moment.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection and try again.";
    default:
      return "Unable to update password. Please try again.";
  }
}

export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<ChangePasswordResult> {
  const user = auth.currentUser;

  if (!user || !user.email) {
    return {
      ok: false,
      code: "auth/no-current-user",
      message: "No authenticated user found. Please sign in again.",
    };
  }

  if (!hasEmailPasswordProvider(user)) {
    return {
      ok: false,
      code: "auth/provider-not-supported",
      message:
        "Password change is not available for accounts signed in with a social provider.",
    };
  }

  if (!currentPassword || !newPassword) {
    return {
      ok: false,
      code: "auth/missing-fields",
      message: "Please fill in all password fields.",
    };
  }

  if (currentPassword === newPassword) {
    return {
      ok: false,
      code: "auth/same-password",
      message: "New password must be different from your current password.",
    };
  }

  try {
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);
    await updatePassword(user, newPassword);
    return { ok: true };
  } catch (err: any) {
    const code: string = err?.code ?? "auth/unknown";
    return {
      ok: false,
      code,
      message: mapChangePasswordError(code),
    };
  }
}


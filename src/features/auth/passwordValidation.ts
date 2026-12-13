export const MIN_PASSWORD_LENGTH = 6;

export type ChangePasswordFields = {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
};

export type ChangePasswordFieldErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmNewPassword?: string;
};

export type ChangePasswordValidation = {
  valid: boolean;
  errors: ChangePasswordFieldErrors;
};

export function validateChangePasswordForm(
  fields: ChangePasswordFields
): ChangePasswordValidation {
  const errors: ChangePasswordFieldErrors = {};

  if (!fields.currentPassword) {
    errors.currentPassword = "Current password is required.";
  }

  if (!fields.newPassword) {
    errors.newPassword = "New password is required.";
  } else if (fields.newPassword.length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `New password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  } else if (
    fields.currentPassword &&
    fields.newPassword === fields.currentPassword
  ) {
    errors.newPassword =
      "New password must be different from your current password.";
  }

  if (!fields.confirmNewPassword) {
    errors.confirmNewPassword = "Please confirm your new password.";
  } else if (fields.confirmNewPassword !== fields.newPassword) {
    errors.confirmNewPassword = "New password and confirmation do not match.";
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}


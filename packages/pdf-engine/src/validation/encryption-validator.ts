import { PDFPasswordManager } from "../encryption/password-validator";

export function validateProtectPdfInputs(params: {
  password: string;
  confirmPassword: string;
}): { valid: boolean; errorCode?: string; message?: string } {
  const res = PDFPasswordManager.validateNewPassword(
    params.password,
    params.confirmPassword
  );
  return {
    valid: res.valid,
    errorCode: res.errorCode,
    message: res.message,
  };
}

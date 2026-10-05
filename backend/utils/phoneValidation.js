export const isValidPhoneNumber = (value) =>
  /^\d{10}$/.test(String(value || ""));

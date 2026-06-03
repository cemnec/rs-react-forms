export const validateEmail = (email: string): boolean => {
  const trimmedEmail = email.trim();

  if (trimmedEmail.length === 0 || trimmedEmail.includes(' ')) {
    return false;
  }

  const emailParts = trimmedEmail.split('@');

  if (emailParts.length !== 2) {
    return false;
  }

  const [localPart, domainPart] = emailParts;

  if (!localPart || !domainPart) {
    return false;
  }

  if (!domainPart.includes('.')) {
    return false;
  }

  const domainParts = domainPart.split('.');

  return domainParts.every((part) => part.length > 0);
};

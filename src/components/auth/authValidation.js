export const validatePassword = (password) => {
  if (password.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(password)) {
    return "Password must contain at least one uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "Password must contain at least one lowercase letter.";
  }
  return null;
};

export const getAuthErrorMessage = (authError) => {
  if (!authError) return "";
  if (authError === "OAuthCallback" || authError === "OAuthSignin") {
    return "Google sign-in failed during callback. Please try again or use your email and password.";
  }
  if (authError === "OAuthAccountNotLinked") {
    return "This email is already registered with another sign-in method.";
  }
  if (authError === "AccessDenied") {
    return "Access was denied. Please sign in with the provider you originally used.";
  }
  return "Sign-in could not be completed. Please try again.";
};

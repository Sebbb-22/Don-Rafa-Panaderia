// Implements the validation rules documented in:
// FR-02 (username format), FR-03 (password strength), FR-16 (email format)

// 4–20 chars, alphanumeric + underscore only
function isValidUsername(username) {
  return /^[a-zA-Z0-9_]{4,20}$/.test(username);
}

// min 8 chars, 1 uppercase, 1 lowercase, 1 number, 1 special char
function isValidPassword(password) {
  const lengthOk = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[@#$!%*?&._-]/.test(password);
  return lengthOk && hasUpper && hasLower && hasNumber && hasSpecial;
}

function passwordRuleChecklist(password) {
  return {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[@#$!%*?&._-]/.test(password)
  };
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = { isValidUsername, isValidPassword, passwordRuleChecklist, isValidEmail };

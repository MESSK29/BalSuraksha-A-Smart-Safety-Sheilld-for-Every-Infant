export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validateEmailOrMobile = (value) => {
  // Check if it's an email
  if (isValidEmail(value)) {
    return true
  }
  
  // Check if it's a 10-digit mobile
  const mobileRegex = /^\d{10}$/
  return mobileRegex.test(value.replace(/\D/g, ''))
}

export function usePreferences() {
  const theme = useCookie('ap-theme', { default: () => 'System', maxAge: 31536000 })
  const folded = useCookie('ap-fold', { default: () => false, maxAge: 31536000 })
  return { theme, folded }
}

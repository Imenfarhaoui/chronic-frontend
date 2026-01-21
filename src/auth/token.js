const TOKEN_KEY = 'chronic_token'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// Décodage minimal (JWT = header.payload.signature). Ici on lit uniquement payload.sub (email) et exp.
export function decodeJwt(token) {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  try {
    const payloadJson = atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    return JSON.parse(payloadJson)
  } catch {
    return null
  }
}

export function isTokenExpired(token) {
  const decoded = decodeJwt(token)
  if (!decoded?.exp) return false
  const nowSeconds = Math.floor(Date.now() / 1000)
  return decoded.exp < nowSeconds
}

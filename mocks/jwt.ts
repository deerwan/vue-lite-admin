interface TokenPayload {
  /** 用户 id */
  sub: string
  type: 'access' | 'refresh'
  /** 过期时间，秒级时间戳 */
  exp: number
}

/**
 * Mock 用的简易 token：只是 Base64 编码的 payload，没有签名，仅用于模拟过期。
 */
export function signToken(sub: string, type: TokenPayload['type'], ttlSeconds: number): string {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }))
  const payload = btoa(
    JSON.stringify({ sub, type, exp: Math.floor(Date.now() / 1000) + ttlSeconds }),
  )
  return `${header}.${payload}.mock`
}

/** 解析并校验 token，无效或过期时返回 null */
export function verifyToken(token: string | null): TokenPayload | null {
  if (!token) return null
  try {
    const payload = JSON.parse(atob(token.split('.')[1] ?? '')) as TokenPayload
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null
  } catch {
    return null
  }
}

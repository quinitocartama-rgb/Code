export const aNombre = (r: string) => r === '/' ? 'inicio' : r.split('/').pop()!

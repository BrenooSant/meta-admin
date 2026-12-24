// Sem 0/O, 1/I/L: a senha é lida em voz alta ou copiada do WhatsApp.
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

function sortear(tamanho: number): string {
  const limite = 256 - (256 % ALFABETO.length)
  let texto = ""
  while (texto.length < tamanho) {
    const [byte] = crypto.getRandomValues(new Uint8Array(1))
    // Descarta a sobra para todas as letras terem a mesma chance
    if (byte < limite) texto += ALFABETO[byte % ALFABETO.length]
  }
  return texto
}

/** Senha que ninguém vai digitar: a conta nasce sem acesso ao app. */
export function senhaDescartavel(): string {
  return sortear(40)
}

/** Senha provisória para o cliente, no formato XXXX-XXXX-XX. */
export function senhaProvisoria(): string {
  const s = sortear(10)
  return `${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`
}

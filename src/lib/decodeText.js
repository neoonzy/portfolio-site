export const DECODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_-+#'
const SCRAMBLEABLE = /[A-Za-zÀ-ÿ0-9]/

/**
 * Um quadro do efeito "decodificar": as primeiras `revealed` letras ficam
 * corretas e o restante vira caracteres aleatórios. Espaços, pontuação e setas
 * nunca mudam, então o comprimento do texto é sempre o mesmo.
 */
export function scrambleFrame(text, revealed, random = Math.random, alphabet = DECODE_ALPHABET) {
  let output = ''
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (index < revealed || !SCRAMBLEABLE.test(char)) output += char
    else output += alphabet[Math.floor(random() * alphabet.length)]
  }
  return output
}

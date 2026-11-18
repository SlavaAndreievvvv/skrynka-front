/** AES-256-GCM output as the server stores it; both fields are base64. */
export interface EncryptedPayload {
  iv: string
  ciphertext: string
}

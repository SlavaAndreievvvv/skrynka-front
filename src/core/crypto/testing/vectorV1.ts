/** Shared vector v1: MUST stay identical to skrynka-back/test/fixtures/crypto-vector-v1.ts. The password has Cyrillic and "ﬁ" (NFKC → "fi"). */
export const VECTOR_V1 = {
  password: 'Скринька ﬁ 2026!',
  passwordNfkcEquivalent: 'Скринька fi 2026!',
  kdfSalt: 'AAECAwQFBgcICQoLDA0ODw==', // bytes 0..15
  kdfIterations: 600_000,
  authKey: 'bJCCYZgslzyO7a5Uhg3OdSscO09jiwwXkHPk+lcTpoI=',
  entry: {
    iv: '163DhyhxVCo4/rtD',
    ciphertext:
      'pJpJdI6EhVvx+AqUohAeVzQQ+I2WGsG5TeFyHeRcYnJYandFhK/6yUdqoZYI91fWgjz35coFMv/7hyvwxfwNTXslMqaS4JXnbml3OjMRlHF3DvBJ8+yyXgbq7f+AZtN2uKo60xe9Dw==',
  },
  plaintext: { name: 'Тест', label: 'password', value: 'p@ss — 🔐', note: 'вектор v1' },
} as const

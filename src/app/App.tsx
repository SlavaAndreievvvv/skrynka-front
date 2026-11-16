import styles from './App.module.css'

// Placeholder until stage 8: unlocked ? <VaultPage /> : <AuthPage />.
// Its strings move to i18n/uk.ts in stage 7.
export default function App() {
  return (
    <main className={styles.page}>
      <h1>Skrynka</h1>
      <p>Менеджер паролів з шифруванням на клієнті.</p>
    </main>
  )
}

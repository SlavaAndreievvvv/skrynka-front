import { uk } from '../i18n/index.ts'
import styles from './App.module.css'

// Placeholder until stage 8: unlocked ? <VaultPage /> : <AuthPage />.
export default function App() {
  return (
    <main className={styles.page}>
      <h1>{uk.app.name}</h1>
      <p>{uk.app.tagline}</p>
    </main>
  )
}

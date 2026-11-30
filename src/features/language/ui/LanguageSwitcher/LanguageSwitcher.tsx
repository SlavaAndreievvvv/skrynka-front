import { getMessages } from '#i18n/index.ts'
import { Icon } from '#ui/Icon/index.ts'
import { useLanguageSwitcher } from './useLanguageSwitcher.ts'
import styles from './LanguageSwitcher.module.css'

export const LanguageSwitcher = () => {
  const switcher = useLanguageSwitcher()
  const text = getMessages().app

  return (
    <div className={styles.switcher} role="group" aria-label={text.languageLabel}>
      <Icon name="globe" className={styles.icon} />
      {switcher.languages.map((language) => {
        const isCurrent = language.locale === switcher.currentLocale
        return (
          <button
            key={language.locale}
            type="button"
            lang={language.locale}
            className={styles.option}
            aria-pressed={isCurrent}
            disabled={switcher.isLocked}
            autoFocus={isCurrent && switcher.shouldFocusCurrent}
            onClick={() => switcher.selectLanguage(language.locale)}
          >
            {language.name}
          </button>
        )
      })}
    </div>
  )
}

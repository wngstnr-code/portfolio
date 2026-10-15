import { profile } from '../data/profile.ts'
import { t } from '../i18n.ts'

export default function ResumeButton() {
  if (!profile.resumeUrl) {
    return (
      <button className="btn" disabled title={t('Coming soon', 'Segera hadir')}>
        {t('Résumé (coming soon)', 'CV (segera hadir)')}
      </button>
    )
  }
  return (
    <a className="btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">
      {t('Download Résumé', 'Unduh CV')}
    </a>
  )
}

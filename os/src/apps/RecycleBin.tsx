import { t } from '../i18n.ts'

export default function RecycleBin() {
  return (
    <div className="doc">
      <p>{t('The Recycle Bin is empty.', 'Recycle Bin kosong.')}</p>
      <p className="muted">{t('All the bugs were taken out yesterday. Probably.', 'Semua bug sudah dibuang kemarin. Mungkin.')}</p>
    </div>
  )
}

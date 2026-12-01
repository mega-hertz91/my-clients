import type { Metadata } from 'next'
import { PlaceholderPage } from '../_components/placeholder-page'

export const metadata: Metadata = {
  title: 'Заявки',
  description: 'Входящие заявки на бронирование',
}

export default function RequestsPage() {
  return <PlaceholderPage title="Заявки" />
}

import './globals.css'
import './project-details.css'
import './quick-search.css'
import './notifications.css'
import { AppShell } from '../components/app-shell'
export const metadata = {
  title: 'ProjectFlow — Project management',
  description: 'A focused workspace for thoughtful, organized work.',
  icons: { icon: '/project-management-icon.webp' },
}
export default function RootLayout({ children }) {
  return (
    <html lang='en'>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  )
}

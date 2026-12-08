export type ProjectStatus = 'live' | 'soon' | 'building'

export interface Project {
  name: string
  tagline: string
  status: ProjectStatus
  icon?: string
  site?: string
  appStore?: string
  /** Direct download for apps shipped outside the App Store. */
  download?: string
}

export const projects: Project[] = [
  {
    name: 'Glimpse',
    tagline: 'Press Space on anything — Quick Look for 450+ file types on Mac.',
    status: 'live',
    icon: '/projects/glimpse.webp',
    site: 'https://glimpse.quyctd.dev',
    download: 'https://glimpse.quyctd.dev/download',
  },
  {
    name: 'Đồng',
    tagline: 'Shared money for the whole household — Living money, what you own, what you owe.',
    status: 'soon',
    icon: '/projects/dong.webp',
    site: 'https://dong.quyctd.dev',
  },
  {
    name: 'Allyup',
    tagline: 'Build habits with your people — one shared habit, photo check-ins.',
    status: 'live',
    icon: '/projects/allyup.webp',
    site: 'https://allyup.club',
    appStore: 'https://apps.apple.com/us/app/allyup/id6760614064',
  },
  {
    name: 'Ichi',
    tagline: 'A calm to-do & focus app — one task at a time.',
    status: 'live',
    icon: '/projects/ichi.webp',
    site: 'https://ichi.quyctd.dev',
    appStore:
      'https://apps.apple.com/vn/app/ichi-one-task-to-do-focus/id6780966525',
  },
  {
    name: 'Ấn Điểm',
    tagline: 'Scorekeeper for Phỏm, Tá Lả, Sâm Lốc, Tiến Lên.',
    status: 'live',
    icon: '/projects/an-diem.webp',
    site: 'https://andiem.quyctd.dev',
    appStore:
      'https://apps.apple.com/vn/app/andiem-score-tracker/id6772962052',
  },
  {
    name: 'Next app',
    tagline: 'Something new is in the works — details soon.',
    status: 'building',
  },
]

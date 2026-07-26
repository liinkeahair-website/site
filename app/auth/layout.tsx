import type { Metadata } from "next"

// Auth pages (login, sign-up, error, callback) must never be indexed by
// search engines. This prevents Google from surfacing the login page instead
// of the public homepage.
export const metadata: Metadata = {
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

import type React from "react"
import { Header } from "./header"
import type { Profile } from "@/lib/types"

interface MainLayoutProps {
  children: React.ReactNode
  user?: Profile
}

export function MainLayout({ children, user }: MainLayoutProps) {
  return (
    <div className="h-screen flex flex-col bg-background">
      <Header user={user} />
      <main className="flex-1 overflow-auto">
        <div className="h-full">{children}</div>
      </main>
    </div>
  )
}

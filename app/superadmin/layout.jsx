"use client"

import  React, { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { LogOut, LayoutDashboard, Building2, Users } from "lucide-react"
import { supabase } from "@/services/supabaseClient"

export default function SuperAdminLayout({
  children,
}) {
  const pathname = usePathname()

    const router = useRouter()
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        const { data } = await supabase
          .from('Users')
          .select('*')
          .eq('auth_user_id', session.user.id)
          .single()
        setUser(data)
      }
    }
    getUser()
  }, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/auth')
  }

  const navItems = [
    { label: "Dashboard", href: "/superadmin", icon: LayoutDashboard },
    { label: "Companies", href: "/superadmin/companies", icon: Building2 },
    { label: "Users", href: "/superadmin/users", icon: Users },
  ]

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col">
        <div className="p-6 border-b border-sidebar-border">
          <h1 className="text-xl font-bold text-sidebar-foreground">Admin Panel</h1>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href || (item.href !== "/superadmin" && pathname.startsWith(item.href))
              return (
                <li key={item.href}>
                  <Link href={item.href}>
                    <Button variant={isActive ? "default" : "ghost"} className="w-full justify-start">
                      <Icon className="w-4 h-4 mr-2" />
                      {item.label}
                    </Button>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="p-4 border-t border-sidebar-border">
          <Button onClick={handleSignOut} variant="outline" className="w-full justify-start bg-transparent">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Topbar */}
        <header className="bg-background border-b border-border px-8 py-6 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-foreground">SaaS Interview App</h2>
            <p className="text-sm text-muted-foreground">Admin Dashboard</p>
          </div>
          <Button onClick={handleSignOut} variant="outline" size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto bg-background">{children}</main>
      </div>
    </div>
  )
}

"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const dashboardData = [
  { month: "Jan", companies: 12, users: 45 },
  { month: "Feb", companies: 15, users: 52 },
  { month: "Mar", companies: 18, users: 61 },
  { month: "Apr", companies: 22, users: 75 },
  { month: "May", companies: 25, users: 89 },
  { month: "Jun", companies: 28, users: 102 },
]

export default function DashboardPage() {
  return (
    <div className="p-8">
      <div className="space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Companies</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">28</div>
              <p className="text-xs text-muted-foreground mt-2">+3 this month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">102</div>
              <p className="text-xs text-muted-foreground mt-2">+13 this month</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Growth Overview</CardTitle>
            <CardDescription>Companies and users growth over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboardData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="companies" fill="hsl(var(--color-primary))" />
                  <Bar dataKey="users" fill="hsl(var(--color-chart-1))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

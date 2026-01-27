"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const dashboardData = [
  { month: "Jan", interviews: 8, hr: 2 },
  { month: "Feb", interviews: 12, hr: 2 },
  { month: "Mar", interviews: 18, hr: 3 },
  { month: "Apr", interviews: 24, hr: 3 },
  { month: "May", interviews: 32, hr: 4 },
  { month: "Jun", interviews: 45, hr: 5 },
]

export default function AdminDashboardPage() {
  return (
    <div className="p-8">
      <div className="space-y-8">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total HR Staff</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">5</div>
              <p className="text-xs text-muted-foreground mt-2">+1 this month</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Interviews Created</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">45</div>
              <p className="text-xs text-muted-foreground mt-2">+13 this month</p>
            </CardContent>
          </Card>
        </div>

        {/* Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Growth Overview</CardTitle>
            <CardDescription>HR staff and interviews growth over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="w-full h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboardData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="interviews" stroke="#3b82f6" strokeWidth={2} />
                  <Line type="monotone" dataKey="hr" stroke="#f59e0b" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

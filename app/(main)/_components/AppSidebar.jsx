"use client";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { SideBarOptions } from "@/services/Constants";
import { supabase } from "@/services/supabaseClient";
import { LogOut, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

export function AppSidebar() {
  const path = usePathname();
  console.log(path);
    const router = useRouter()

  const handleSignOut = async () => {
      await supabase.auth.signOut()
      router.push('/auth')
    }
  return (
    <Sidebar>
      <SidebarHeader className="flex items-center mt-5">
        {/* <Image src={'/logo.png'} alt="logo" width={200}
                    height={100}
                    className="w-[150px]"
                /> */}
        <div className="text-2xl font-extrabold tracking-tight leading-none">
          <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
            Astranyx
          </span>
          <span className="text-muted-foreground">.ai</span>
        </div>
        <Link href={"/dashboard/create-interview"}>
          <Button className="w-full mt-5">
            {" "}
            <Plus /> Create New Interview{" "}
          </Button>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarContent>
            <SidebarMenu>
              {SideBarOptions.map((option, index) => (
                <SidebarMenuItem key={index} className="p-1">
                  <SidebarMenuButton
                    asChild
                    className={`p-5 ${path == option.path && "bg-blue-50"}`}
                  >
                    <Link href={option.path}>
                      <option.icon
                        className={` ${path == option.path && "text-primary"}`}
                      />
                      <span
                        className={`text-[16px] font-medium ${
                          path == option.path && "text-primary"
                        }`}
                      >
                        {option.name}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
            <div className="p-4 border-t border-sidebar-border">
          <Button onClick={handleSignOut} variant="outline" className="w-full justify-start bg-transparent">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </div>
          </SidebarContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter />
    </Sidebar>
  );
}

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/services/supabaseClient";

export default function AuthCallback() {
  const router = useRouter();
  const [logs, setLogs] = useState([]);

  const addLog = (message, data = null) => {
    const logEntry = `${new Date().toISOString()}: ${message}`;
    console.log(logEntry, data || "");
    setLogs((prev) => [...prev, { message, data }]);
  };

  useEffect(() => {
    const handleCallback = async () => {
      try {
        addLog("🔐 Callback page loaded");
        addLog("🌐 Current URL", window.location.href);
        addLog("🔗 URL Hash", window.location.hash);
        addLog("🔗 URL Search", window.location.search);

        // Wait a bit for the URL to be processed
        addLog("⏳ Waiting for auth to process...");
        await new Promise((resolve) => setTimeout(resolve, 2000));

        addLog("📡 Checking for session...");
        const {
          data: { session },
          error: sessionError,
        } = await supabase.auth.getSession();

        addLog("📦 Session result", {
          hasSession: !!session,
          error: sessionError?.message,
          userId: session?.user?.id,
          userEmail: session?.user?.email,
        });

        if (sessionError) {
          addLog("❌ Session error", sessionError);
          await new Promise((resolve) => setTimeout(resolve, 3000));
          router.push("/auth?error=auth_failed");
          return;
        }

        if (!session) {
          addLog("❌ No session found");
          await new Promise((resolve) => setTimeout(resolve, 3000));
          router.push("/auth?error=no_session");
          return;
        }

        addLog("✅ Session exists!");
        addLog("👤 Looking up user in database...");

        const { data: user, error: dbError } = await supabase
          .from("Users")
          .select(
            "id, role,name, organization_id, is_active, auth_user_id, email"
          )
          .eq("email", session.user.email)
          .single();

        addLog("🗄️ Database query result", {
          found: !!user,
          error: dbError?.message,
          user: user,
        });

        if (dbError) {
          addLog("❌ Database error", dbError);
          await supabase.auth.signOut();
          await new Promise((resolve) => setTimeout(resolve, 3000));
          router.push("/auth?error=user_not_found");
          return;
        }

        if (!user) {
          addLog("❌ User not found in database");
          await supabase.auth.signOut();
          await new Promise((resolve) => setTimeout(resolve, 3000));
          router.push("/auth?error=user_not_found");
          return;
        }

        if (!user.is_active) {
          addLog("❌ User is inactive");
          await supabase.auth.signOut();
          await new Promise((resolve) => setTimeout(resolve, 3000));
          router.push("/auth?error=account_inactive");
          return;
        }

        addLog("✅ User found and active", { role: user.role });

        // Link auth_user_id if not already linked
        if (!user.auth_user_id) {
          addLog("🔗 Linking auth_user_id...");
          const { error: updateError } = await supabase
            .from("Users")
            .update({ auth_user_id: session.user.id })
            .eq("id", user.id);

          if (updateError) {
            addLog("⚠️ Failed to link auth_user_id", updateError);
          } else {
            addLog("✅ auth_user_id linked successfully");
          }
        }

        // Redirect based on role
        const destination =
          user.role === "superadmin"
            ? "/superadmin"
            : user.role === "admin"
            ? "/admin"
            : "/dashboard";
        addLog("➡️ Redirecting to", destination);

        const appUser = {
          name: user?.name ?? "",
          email: user.email,
          role: user.role,
          organization_id: user.organization_id,
        };
        localStorage.setItem("app_user", JSON.stringify(appUser));
        // Use window.location for hard redirect
        window.location.href = destination;
      } catch (error) {
        addLog("💥 Unexpected error", error);
        await new Promise((resolve) => setTimeout(resolve, 3000));
        router.push("/auth?error=unexpected");
      }
    };

    handleCallback();
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">
            Processing authentication...
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4 max-h-96 overflow-y-auto">
          <h3 className="font-semibold mb-2 text-sm">Debug Logs:</h3>
          {logs.map((log, index) => (
            <div key={index} className="text-xs mb-2 font-mono">
              <div className="font-semibold text-gray-700">{log.message}</div>
              {log.data && (
                <pre className="text-gray-600 ml-4 mt-1">
                  {JSON.stringify(log.data, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

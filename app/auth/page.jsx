"use client";
import { Button } from "@/components/ui/button";
import { supabase } from "@/services/supabaseClient";
import Image from "next/image";
import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";

function LoginContent() {
  const [loading, setLoading] = useState(false);
  const [debugInfo, setDebugInfo] = useState('');
  const searchParams = useSearchParams();
  const error = searchParams.get('error');

  useEffect(() => {
    const checkExistingSession = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        console.log('⚠️ Already have session on login page:', session.user.email)
        setDebugInfo(`Already logged in as ${session.user.email}`)
      }
    }
    checkExistingSession()
  }, [])

  const errorMessages = {
    auth_failed: 'Authentication failed. Please try again.',
    no_session: 'Could not establish session. Please try again.',
    user_not_found: 'User not found. Please contact your administrator.',
    account_inactive: 'Your account is inactive. Please contact support.',
    invalid_role: 'Invalid user role. Please contact support.',
    unexpected: 'An unexpected error occurred. Please try again.'
  };

  const signInWithGoogle = async () => {
    setLoading(true);
    console.log('🚀 Starting Google OAuth')
    console.log('🌐 Origin:', window.location.origin)
    console.log('🔗 Redirect will be:', `${window.location.origin}/auth/callback`)

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    console.log('📤 OAuth response:', { data, error })

    if (error) {
      console.error("OAuth Error:", error.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-screen">
      <div className="flex flex-col items-center border rounded-2xl p-8">
        <div className="text-2xl font-extrabold tracking-tight leading-none">
          <span className="bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-600 bg-clip-text text-transparent">
            Astranyx
          </span>
          <span className="text-muted-foreground">.ai</span>
        </div>
        <div className="flex items-center flex-col">
          <Image
            src={"/login.png"}
            alt="login"
            width={600}
            height={400}
            className="w-[400px] h-[250px] rounded-2xl"
          />
          <h2 className="text-2xl font-bold text-center mt-5">
            Welcome to Astranyx.ai
          </h2>
          <p className="text-gray-500 text-center">
            Sign In With Google Authentication
          </p>
          
          {debugInfo && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-blue-600 text-sm text-center">{debugInfo}</p>
            </div>
          )}
          
          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">
                {errorMessages[error] || 'An error occurred. Please try again.'}
              </p>
            </div>
          )}

          <Button 
            className="mt-7 w-full" 
            onClick={signInWithGoogle}
            disabled={loading}
          >
            {loading ? "Signing in..." : "Login with Google"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Login() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    }>
      <LoginContent />
    </Suspense>
  );
}

export default Login;
import LoginForm from "@/components/auth/LoginForm";
import React, { Suspense } from "react";

const LoginPage = () => {
  return (
    <div>
      <Suspense fallback={<div className="min-h-screen bg-orange-50/30 dark:bg-[#0B0C0F] flex items-center justify-center"><div className="animate-spin rounded-full h-9 w-9 border-2 border-[#EF7426] border-t-transparent"></div></div>}>
        <LoginForm></LoginForm>
      </Suspense>
    </div>
  );
};

export default LoginPage;
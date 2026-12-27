import { RegisterForm } from "@/components/auth/RegisterForm";
import React, { Suspense } from "react";

const RegisterPage = () => {
  return (
    <div>
      <Suspense fallback={<div className="min-h-screen bg-orange-50/30 dark:bg-[#0B0C0F] flex items-center justify-center"><div className="animate-spin rounded-full h-9 w-9 border-2 border-[#EF7426] border-t-transparent"></div></div>}>
        <RegisterForm></RegisterForm>
      </Suspense>
    </div>
  );
};

export default RegisterPage;
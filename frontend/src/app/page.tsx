"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./context/AuthContext";

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (!user) router.replace("/login");
    else if (user.role === "ADMIN") router.replace("/admin");
    else if (user.role === "LANDOWNER") router.replace("/land");
    else router.replace("/dashboard");
  }, [user, isLoading, router]);

  return null;
}

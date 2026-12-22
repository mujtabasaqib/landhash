"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "./context/AuthContext";
import Navbar from "./components/landing/Navbar";
import Hero from "./components/landing/Hero";
import About from "./components/landing/About";
import HowItWorks from "./components/landing/HowItWorks";
import Footer from "./components/landing/Footer";
import "./components/landing/landing.css";

export default function RootPage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading || !user) return;
    if (user.role === "ADMIN") router.replace("/admin");
    else if (user.role === "LANDOWNER") router.replace("/land");
    else router.replace("/dashboard");
  }, [user, isLoading, router]);

  // Render nothing while checking the session or redirecting.
  if (isLoading || user) return null;

  return (
    <div className="min-h-screen font-(family-name:--font-body)">
      <Navbar />
      <main>
        <Hero />
        <HowItWorks />
        <About />
      </main>
      <Footer />
    </div>
  );
}
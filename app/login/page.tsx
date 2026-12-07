"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { BrandLogo } from "@/components/brand-logo";
import { DecorIcon } from "@/components/decor-icon";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-background p-4">
      <div className="fixed top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      <div className="relative w-full max-w-md border bg-background p-8">
        <DecorIcon position="top-left" />
        <DecorIcon position="top-right" />
        <DecorIcon position="bottom-left" />
        <DecorIcon position="bottom-right" />

        <div className="space-y-6">
          {/* Brand Logo */}
          <div className="flex flex-col items-center text-center">
            <div className="mb-3 flex h-11 items-center justify-center rounded-lg border bg-muted/30 px-3">
              <BrandLogo className="h-6 w-auto" />
            </div>
            <h1 className="font-heading text-base font-medium tracking-tight text-foreground">
              TerraCortex
            </h1>
            <div className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              Operations Intelligence
            </div>
          </div>

          <div className="space-y-1 text-center">
            <h2 className="font-heading text-xl font-medium tracking-tight text-foreground">
              Sign In
            </h2>
            <p className="text-xs text-muted-foreground">
              Excavator Fleet Operations Intelligence System
            </p>
          </div>

          {/* Input Fields */}
          <form
            onSubmit={(e) => e.preventDefault()}
            className="space-y-4 text-left text-xs"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-email"
                  className="font-mono text-[10px] text-muted-foreground uppercase"
                >
                  Username or Email
                </label>
                <span className="text-[10px] text-muted-foreground">
                  Internal ID accepted
                </span>
              </div>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-email"
                  name="email"
                  autoComplete="username"
                  type="text"
                  defaultValue="admin@terracortex.com"
                  className="h-9 pl-8 text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="login-password"
                  className="font-mono text-[10px] text-muted-foreground uppercase"
                >
                  Password
                </label>
                <a
                  href="#"
                  className="text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="login-password"
                  name="password"
                  autoComplete="current-password"
                  type={showPassword ? "text" : "password"}
                  defaultValue="password123"
                  className="h-9 pr-9 pl-8 text-xs"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer text-muted-foreground"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="keep_signed"
                name="keep_signed"
                defaultChecked
                className="size-3.5 rounded accent-foreground"
              />
              <label
                htmlFor="keep_signed"
                className="cursor-pointer text-xs text-muted-foreground select-none"
              >
                Keep me signed in for 30 days
              </label>
            </div>
          </form>

          {/* Submit Button */}
          <Button asChild size="lg" className="w-full">
            <Link href="/">
              <span>Sign In</span>
              <ArrowRight className="size-4" />
            </Link>
          </Button>

          {/* Security Badges */}
          <div className="flex items-center justify-center gap-6 border-t pt-4 text-[10px] text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              SOC2 Type II Certified
            </span>
            <span className="flex items-center gap-1.5">
              <Cpu className="size-3.5 text-muted-foreground" />
              Hardware FIDO2 Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

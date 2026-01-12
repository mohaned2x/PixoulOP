"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface BackLinkProps {
  href?: string
  label?: string
  className?: string
}

export function BackLink({ href = "/", label = "Back to main", className }: BackLinkProps) {
  return (
    <Link href={href} className={cn("inline-block", className)}>
      <Button variant="ghost" size="sm" className="gap-2">
        <ArrowLeft className="w-4 h-4" />
        {label}
      </Button>
    </Link>
  )
}


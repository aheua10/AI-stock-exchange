"use client";

import { Badge } from "@chakra-ui/react";
import { useSession } from "../lib/session";

export function SessionSummary() {
  const { status, user, plan, role } = useSession();

  if (status === "loading" || !user) {
    return <span className="text-slate-300">Guest</span>;
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-100">{user.email}</span>
      <Badge colorScheme="purple" variant="subtle">
        {role}
      </Badge>
      <Badge colorScheme="blue" variant="solid">
        {plan}
      </Badge>
    </div>
  );
}


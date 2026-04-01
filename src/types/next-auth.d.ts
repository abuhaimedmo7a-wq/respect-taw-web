import type { Role } from "@/generated/prisma/client";
import type { DefaultSession } from "next-auth";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      username: string;
      role: Role | string;
    } & DefaultSession["user"];
  }

  interface User {
    username: string;
    role: Role | string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    username?: string;
    role?: Role | string;
  }
}

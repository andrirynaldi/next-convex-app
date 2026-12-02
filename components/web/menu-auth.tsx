"use client"
import { useConvexAuth } from "convex/react";
import Link from "next/link";
import { Button, buttonVariants } from "../ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "../ui/toast";
import { useRouter } from "next/navigation";

export function MenuAuth() {
    const { isAuthenticated, isLoading } = useConvexAuth();
    const router = useRouter();
    async function handleLogout() {
        await authClient.signOut({
            fetchOptions : {
            onSuccess: () => {
                    toast.add({
                        type: "success",
                        title: "Logged out",
                        description: "You have been logged out successfully.",
                    });
                    router.push("/");
                },
                onError: (error) => { 
                    toast.add({
                        type: "error",
                        title: "Error",
                        description: error.error.message
                    })
                }
            
        }
        });
    }
    if (isLoading) return null;
    if (isAuthenticated) {
        return (
            <Button onClick={handleLogout}>Logout</Button>
        )
     } else {
        return (
            <>
                <Link className={buttonVariants()} href="/auth/sign-up">Sign up</Link>
                <Link className={buttonVariants({
                    variant: "outline",
                })} href="/auth/login">Login</Link>
            </>
        )
    }
}
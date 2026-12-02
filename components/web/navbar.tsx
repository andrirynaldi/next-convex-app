
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";
import { MenuAuth } from "./menu-auth";
import { SearchInput } from "./SearchInput";

export function Navbar() { 
    
    return (
        <nav className="flex py-5 items-center justify-between">
            <div className="flex items-center gap-8">
                <Link href="/">
                 <h1 className="text-3xl font-bold">Next<span className="text-primary">Pro</span></h1>
                </Link>
                <div className="flex items-center gap-2">
                    <Link className={buttonVariants({
                        variant: "ghost",
                    })} href="/">Home</Link>
                    <Link className={buttonVariants({
                        variant: "ghost",
                    })} href="/blog">Blog</Link>
                    <Link className={buttonVariants({
                        variant: "ghost",
                    })} href="/create">Create</Link>
                </div>                
            </div>
            <div className="flex items-center gap-2">
                <div className="hidden md:block mr-2">
                    <SearchInput/>
                </div>
                <MenuAuth />        
                <ThemeToggle />
            </div>
        </nav>
    )
}
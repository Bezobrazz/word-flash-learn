import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Book, GraduationCap, LogOut, User as UserIcon, Loader2 } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export function Header() {
  const [location] = useLocation();
  const { user, logout, isLoggingOut } = useAuth();

  const isActive = (path: string) => location === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-green-300 flex items-center justify-center text-white shadow-lg shadow-primary/20 group-hover:scale-105 transition-transform duration-300">
            <Book className="w-4 h-4" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">
            LexiLearn
          </span>
        </Link>

        {user && (
          <nav className="hidden md:flex items-center gap-1">
            <Link href="/" className={`
              px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200
              ${isActive("/") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}
            `}>
              Dictionary
            </Link>
            <Link href="/training" className={`
              px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200
              ${isActive("/training") ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}
            `}>
              Training
            </Link>
          </nav>
        )}

        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full ring-2 ring-transparent hover:ring-primary/20">
                  {user.profileImageUrl ? (
                    <img 
                      src={user.profileImageUrl} 
                      alt={user.firstName || "User"} 
                      className="h-9 w-9 rounded-full object-cover"
                    />
                  ) : (
                    <div className="h-9 w-9 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <UserIcon className="w-5 h-5" />
                    </div>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 rounded-xl" align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.firstName} {user.lastName}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  className="text-destructive focus:text-destructive cursor-pointer"
                  onClick={() => logout()}
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogOut className="mr-2 h-4 w-4" />}
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <a href="/api/login">
              <Button className="rounded-xl font-medium">Log in</Button>
            </a>
          )}
        </div>
      </div>

      {/* Mobile Bottom Nav */}
      {user && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-lg border-t border-border/50 pb-safe z-50">
          <div className="flex justify-around items-center h-16">
            <Link href="/" className={`flex flex-col items-center gap-1 p-2 w-full ${isActive("/") ? "text-primary" : "text-muted-foreground"}`}>
              <Book className="w-5 h-5" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Words</span>
            </Link>
            <Link href="/training" className={`flex flex-col items-center gap-1 p-2 w-full ${isActive("/training") ? "text-primary" : "text-muted-foreground"}`}>
              <GraduationCap className="w-5 h-5" />
              <span className="text-[10px] font-medium uppercase tracking-wide">Train</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

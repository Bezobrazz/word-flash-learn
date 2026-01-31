import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-muted/30">
      <div className="bg-card p-8 rounded-3xl shadow-xl border border-border max-w-md w-full text-center">
        <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-600">
          <AlertTriangle className="w-10 h-10" />
        </div>
        
        <h1 className="text-4xl font-display font-bold mb-4 text-foreground">404</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Oops! The page you're looking for doesn't exist or has been moved.
        </p>

        <Link href="/">
          <Button className="w-full h-12 rounded-xl font-medium text-lg">
            Return Home
          </Button>
        </Link>
      </div>
    </div>
  );
}

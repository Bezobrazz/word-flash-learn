import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Book, Brain, Zap } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/40 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-primary to-green-300 flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Book className="w-4 h-4" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">LexiLearn</span>
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login">
              <Button variant="ghost" className="font-medium text-muted-foreground hover:text-primary">Log in</Button>
            </a>
            <a href="/api/login">
              <Button className="rounded-xl shadow-lg shadow-primary/25">Get Started</Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        {/* Background blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl opacity-30 pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full blur-3xl mix-blend-multiply animate-blob" />
          <div className="absolute top-20 right-10 w-72 h-72 bg-blue-300/20 rounded-full blur-3xl mix-blend-multiply animate-blob animation-delay-2000" />
        </div>

        <div className="container mx-auto px-4 text-center relative z-10">
          <h1 className="text-5xl md:text-7xl font-display font-bold text-foreground mb-6 leading-tight tracking-tight">
            Master Vocabulary <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-green-400">
              Without The Stress
            </span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Build your personal dictionary and use our spaced repetition system to remember words forever.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <a href="/api/login" className="w-full sm:w-auto">
              <Button size="lg" className="w-full h-14 rounded-2xl text-lg px-8 shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90">
                Start Learning Now
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
            <a href="/api/login" className="w-full sm:w-auto">
              <Button size="lg" variant="outline" className="w-full h-14 rounded-2xl text-lg px-8 border-2">
                Log In
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-muted/30 border-y border-border/40">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Book className="w-8 h-8 text-blue-500" />}
              title="Personal Dictionary"
              description="Create your own collection of words. Add translations, examples, and notes that make sense to you."
            />
            <FeatureCard 
              icon={<Brain className="w-8 h-8 text-primary" />}
              title="Smart Repetition"
              description="Our algorithm tracks which words you struggle with and schedules them for review at the perfect time."
            />
            <FeatureCard 
              icon={<Zap className="w-8 h-8 text-amber-500" />}
              title="Instant Progress"
              description="Track your mastery level for each word. Watch your vocabulary grow from 'learning' to 'mastered'."
            />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-background text-center">
        <div className="container mx-auto px-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} LexiLearn. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-background p-8 rounded-3xl border border-border/50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
      <div className="w-16 h-16 bg-muted rounded-2xl flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-xl font-bold font-display mb-3">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">
        {description}
      </p>
    </div>
  );
}

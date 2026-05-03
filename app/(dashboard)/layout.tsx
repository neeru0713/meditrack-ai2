import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import TopBar from "@/components/layout/TopBar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session) redirect("/login");

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar user={session.user} />
      <div className="flex-1 flex flex-col min-w-0 ml-64">
        <TopBar user={session.user} />
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
        {/* Footer */}
        <footer className="px-6 py-4 border-t border-border/30 text-xs text-muted-foreground flex items-center justify-between">
          <span>MediTrack AI — Intelligent Health Management</span>
          <div className="flex items-center gap-3">
            <span>Built by <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-medium">Your Name</a></span>
            <a href="https://github.com/yourusername" target="_blank" rel="noopener noreferrer" className="hover:text-primary">GitHub</a>
            <a href="https://linkedin.com/in/yourusername" target="_blank" rel="noopener noreferrer" className="hover:text-primary">LinkedIn</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

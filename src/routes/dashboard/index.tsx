import { createFileRoute } from "@tanstack/react-router";
import { Link } from "@tanstack/react-router";
import { MessageSquare, MessageCircle, ArrowRight, KeyRound } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SidebarLayout } from "@/components/layout/SidebarLayout";

export const Route = createFileRoute("/dashboard/")({
  component: Dashboard,
});

function Dashboard() {
  return (
    <SidebarLayout>
      <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="text-center md:text-left">
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            Welcome to <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">AI Agent BY SGR</span>
          </h1>
          <p className="text-xl text-muted-foreground mt-4 max-w-2xl">
            Choose a powerful AI assistant to accelerate your content creation workflow.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Link to="/message-generator" className="group">
            <Card className="relative overflow-hidden h-full border-none shadow-xl shadow-indigo-100 dark:shadow-none hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 dark:bg-indigo-900/20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
              <CardHeader className="relative z-10 pt-8">
                <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-200 dark:shadow-none">
                  <MessageSquare className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold group-hover:text-indigo-600 transition-colors">Message Generator</CardTitle>
                <CardDescription className="text-base mt-2 leading-relaxed">
                  Transform complex YouTube transcripts into high-converting, personalized outreach messages in seconds.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10 pt-4">
                <div className="inline-flex items-center justify-center px-6 py-2 rounded-full bg-slate-900 text-white text-sm font-bold group-hover:bg-indigo-600 transition-all">
                  Launch Generator <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/comment-generator" className="group">
            <Card className="relative overflow-hidden h-full border-none shadow-xl shadow-emerald-100 dark:shadow-none hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 dark:bg-emerald-900/20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
              <CardHeader className="relative z-10 pt-8">
                <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-200 dark:shadow-none">
                  <MessageCircle className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold group-hover:text-emerald-500 transition-colors">Comment Generator</CardTitle>
                <CardDescription className="text-base mt-2 leading-relaxed">
                  Generate 10 natural, positive comments from any social media caption to boost your engagement instantly.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10 pt-4">
                <div className="inline-flex items-center justify-center px-6 py-2 rounded-full bg-slate-900 text-white text-sm font-bold group-hover:bg-emerald-500 transition-all">
                  Launch Generator <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link to="/keyword-research" className="group">
            <Card className="relative overflow-hidden h-full border-none shadow-xl shadow-amber-100 dark:shadow-none hover:shadow-2xl hover:-translate-y-1 transition-all duration-300">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-50 dark:bg-amber-900/20 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-110" />
              <CardHeader className="relative z-10 pt-8">
                <div className="w-16 h-16 bg-amber-500 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-amber-200 dark:shadow-none">
                  <KeyRound className="w-8 h-8 text-white" />
                </div>
                <CardTitle className="text-2xl font-bold group-hover:text-amber-500 transition-colors">Keyword Research</CardTitle>
                <CardDescription className="text-base mt-2 leading-relaxed">
                  Discover 20+ high-potential keywords, long-tail variations, and search intent insights from any seed keyword.
                </CardDescription>
              </CardHeader>
              <CardContent className="relative z-10 pt-4">
                <div className="inline-flex items-center justify-center px-6 py-2 rounded-full bg-slate-900 text-white text-sm font-bold group-hover:bg-amber-500 transition-all">
                  Research Now <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-100 shadow-sm">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1 space-y-4">
              <h2 className="text-2xl font-bold">Pro Tip: Personalization is Key</h2>
              <p className="text-muted-foreground">
                Our AI analyzes the deep context of your inputs. For best results with the Message Generator, paste the full transcript including timestamps if available.
              </p>
            </div>
            <div className="w-full md:w-auto">
              <Button variant="outline" size="lg" className="rounded-2xl border-2 px-8">View History</Button>
            </div>
          </div>
        </div>
      </div>
    </SidebarLayout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { KeyRound, Sparkles, Copy, Check, ArrowRight, Loader2 } from "lucide-react";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { generateContent } from "@/lib/ai.functions";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

export const Route = createFileRoute("/keyword-research/")({
  component: KeywordResearchPage,
});

function KeywordResearchPage() {
  const [keyword, setKeyword] = useState("");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const generateFn = useServerFn(generateContent);

  const mutation = useMutation({
    mutationFn: async (inputText: string) => {
      const response = await generateFn({ data: { inputText, type: "keyword" } });
      return response.output;
    },
    onSuccess: (output) => {
      setResult(output);
      toast.success("Keyword research generated!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to generate keyword research.");
    },
  });

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!keyword.trim()) {
      toast.error("Please enter a keyword.");
      return;
    }
    mutation.mutate(keyword.trim());
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    toast.success("Copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <SidebarLayout>
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold mb-4">
            <KeyRound className="w-3 h-3" />
            SEO & Research Tool
          </div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 dark:text-white">
            Keyword <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Research</span>
          </h1>
          <p className="text-xl text-muted-foreground mt-4 max-w-2xl">
            Enter any keyword and get 20+ research-backed keyword ideas, long-tail variations, and search intent insights.
          </p>
        </div>

        <Card className="border-none shadow-xl shadow-indigo-100 dark:shadow-none overflow-hidden">
          <CardHeader className="bg-gradient-to-r from-indigo-50 to-violet-50 dark:from-indigo-900/20 dark:to-violet-900/20 border-b">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-600" />
              Start Your Research
            </CardTitle>
            <CardDescription>Paste a seed keyword below to discover high-potential keyword opportunities.</CardDescription>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <form onSubmit={handleGenerate} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Seed Keyword</label>
                <Textarea
                  placeholder="e.g. YouTube SEO, digital marketing, content creation..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="min-h-[120px] resize-none rounded-xl border-slate-200 focus-visible:ring-indigo-500"
                />
              </div>
              <Button
                type="submit"
                disabled={mutation.isPending}
                className="w-full md:w-auto bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white font-bold rounded-xl px-8 py-6 text-base shadow-lg shadow-indigo-200 transition-all"
              >
                {mutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Researching...
                  </>
                ) : (
                  <>
                    Generate Research <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {result && (
          <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden animate-in fade-in zoom-in-95 duration-500">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-900/50 border-b flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">Research Results</CardTitle>
                <CardDescription>Keyword ideas and insights based on your input.</CardDescription>
              </div>
              <Button variant="outline" size="sm" onClick={handleCopy} className="gap-2 rounded-lg">
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied!" : "Copy All"}
              </Button>
            </CardHeader>
            <CardContent className="p-6 md:p-8">
              <div className="prose dark:prose-invert max-w-none">
                <pre className="whitespace-pre-wrap font-sans text-sm md:text-base leading-relaxed text-slate-700 dark:text-slate-300 bg-transparent p-0">
                  {result}
                </pre>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </SidebarLayout>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { SidebarLayout } from "@/components/layout/SidebarLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { format } from "date-fns";

export const Route = createFileRoute("/history/")({
  component: HistoryPage,
});

function HistoryPage() {
  const { data: history, isLoading } = useQuery({
    queryKey: ["generations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("generations")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const messages = history?.filter((h) => h.type === "message") || [];
  const comments = history?.filter((h) => h.type === "comment") || [];
  const keywords = history?.filter((h) => h.type === "keyword") || [];

  return (
    <SidebarLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">Generation History</h1>
          <p className="text-muted-foreground mt-2">Review your past generated content.</p>
        </div>

        <Tabs defaultValue="messages" className="w-full">
          <TabsList>
            <TabsTrigger value="messages">Messages</TabsTrigger>
            <TabsTrigger value="comments">Comments</TabsTrigger>
            <TabsTrigger value="keywords">Keywords</TabsTrigger>
          </TabsList>
          
          <TabsContent value="messages" className="space-y-4 mt-6">
            {isLoading ? (
              <p>Loading history...</p>
            ) : messages.length === 0 ? (
              <p className="text-muted-foreground">No message history found.</p>
            ) : (
              messages.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium flex justify-between">
                      <span>{format(new Date(item.created_at), "PPP")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Input Transcript</p>
                      <p className="text-sm line-clamp-2 italic text-muted-foreground bg-muted p-2 rounded">{item.input_text}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Generated Message</p>
                      <p className="text-sm whitespace-pre-wrap">{item.output_text}</p>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="comments" className="space-y-4 mt-6">
            {isLoading ? (
              <p>Loading history...</p>
            ) : comments.length === 0 ? (
              <p className="text-muted-foreground">No comment history found.</p>
            ) : (
              comments.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium flex justify-between">
                      <span>{format(new Date(item.created_at), "PPP")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Input Caption</p>
                      <p className="text-sm italic text-muted-foreground bg-muted p-2 rounded">{item.input_text}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Generated Comments</p>
                      <div className="space-y-2">
                        {item.output_text.split("\n").map((c: string, i: number) => (
                          <p key={i} className="text-sm bg-white p-2 border rounded">{c}</p>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          <TabsContent value="keywords" className="space-y-4 mt-6">
            {isLoading ? (
              <p>Loading history...</p>
            ) : keywords.length === 0 ? (
              <p className="text-muted-foreground">No keyword research history found.</p>
            ) : (
              keywords.map((item) => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className="text-sm font-medium flex justify-between">
                      <span>{format(new Date(item.created_at), "PPP")}</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Seed Keyword</p>
                      <p className="text-sm italic text-muted-foreground bg-muted p-2 rounded">{item.input_text}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Research Results</p>
                      <pre className="text-sm whitespace-pre-wrap font-sans">{item.output_text}</pre>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>
        </Tabs>
      </div>
    </SidebarLayout>
  );
}

"use client";
import { useState, useRef, useEffect } from "react";
import { Brain, Sparkles, RefreshCw, Send, Bot, User, AlertCircle, Pill, TrendingUp } from "lucide-react";
import { useChat } from "ai/react";
import { toast } from "sonner";

const INSIGHT_TYPES = [
  { id: "general", label: "General Insights", icon: Brain, description: "AI analysis of all your health data with personalised recommendations" },
  { id: "weekly", label: "Weekly Digest", icon: TrendingUp, description: "A warm summary of your health week and goals for next week" },
  { id: "medications", label: "Medication Review", icon: Pill, description: "Analysis of your current medication regimen and schedule" },
];

export default function InsightsPage() {
  const [insights, setInsights] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<"insights" | "chat">("insights");

  const { messages, input, handleInputChange, handleSubmit, isLoading: chatLoading } = useChat({
    api: "/api/ai/chat",
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function generateInsight(type: string) {
    setLoading(prev => ({ ...prev, [type]: true }));
    setInsights(prev => ({ ...prev, [type]: "" }));

    try {
      const res = await fetch("/api/ai/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed");
      }

      // Stream the response
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        // Parse SSE data chunks
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            const data = line.slice(6);
            if (data === "[DONE]") break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.type === "text-delta" && parsed.textDelta) {
                accumulated += parsed.textDelta;
                setInsights(prev => ({ ...prev, [type]: accumulated }));
              }
            } catch { /* skip parse errors */ }
          }
        }
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate insights");
      if (!process.env.NEXT_PUBLIC_APP_URL?.includes("localhost")) {
        toast.error("Make sure GROQ_API_KEY is set in your environment");
      }
    } finally {
      setLoading(prev => ({ ...prev, [type]: false }));
    }
  }

  function formatInsightText(text: string) {
    // Convert markdown-like formatting to JSX
    return text.split("\n").map((line, i) => {
      if (line.startsWith("## ")) return <h2 key={i} className="text-lg font-bold mt-4 mb-2" style={{ fontFamily: "var(--font-display)" }}>{line.slice(3)}</h2>;
      if (line.startsWith("# ")) return <h1 key={i} className="text-xl font-bold mt-4 mb-2" style={{ fontFamily: "var(--font-display)" }}>{line.slice(2)}</h1>;
      if (line.startsWith("**") && line.endsWith("**")) return <p key={i} className="font-semibold mt-2">{line.slice(2, -2)}</p>;
      if (line.startsWith("- ") || line.startsWith("• ") || line.match(/^[•\-*]\s/)) {
        return <li key={i} className="ml-4 mb-1 text-sm leading-relaxed">{line.replace(/^[•\-*]\s/, "")}</li>;
      }
      if (line.trim() === "") return <br key={i} />;
      return <p key={i} className="text-sm leading-relaxed mb-1">{line}</p>;
    });
  }

  return (
    <div className="space-y-6">
      <div className="animate-in">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-9 h-9 rounded-xl bg-violet-100 flex items-center justify-center">
            <Brain className="w-5 h-5 text-violet-600" />
          </div>
          <h1 className="text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>AI Health Insights</h1>
        </div>
        <p className="text-muted-foreground ml-12">Powered by Llama 3.3 · Analyses your personal health data for meaningful patterns</p>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl animate-in animate-in-delay-1">
        <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          <strong>Medical Disclaimer:</strong> AI insights are for informational purposes only and are not a substitute for professional medical advice, diagnosis, or treatment. Always consult your healthcare provider.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-secondary rounded-xl w-fit animate-in animate-in-delay-1">
        <button onClick={() => setActiveTab("insights")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "insights" ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Health Analysis</span>
        </button>
        <button onClick={() => setActiveTab("chat")} className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeTab === "chat" ? "bg-white shadow-sm text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <span className="flex items-center gap-2"><Bot className="w-4 h-4" />AI Chat</span>
        </button>
      </div>

      {activeTab === "insights" && (
        <div className="space-y-5 animate-in">
          {INSIGHT_TYPES.map(({ id, label, icon: Icon, description }) => (
            <div key={id} className="bg-white rounded-2xl border border-border/50 shadow-sm overflow-hidden">
              <div className="p-5 border-b border-border/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-violet-50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-violet-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold">{label}</h2>
                    <p className="text-xs text-muted-foreground">{description}</p>
                  </div>
                </div>
                <button
                  onClick={() => generateInsight(id)}
                  disabled={loading[id]}
                  className="btn-primary"
                >
                  {loading[id] ? (
                    <><RefreshCw className="w-4 h-4 animate-spin" /> Analysing...</>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> {insights[id] ? "Refresh" : "Generate"}</>
                  )}
                </button>
              </div>
              <div className="p-5">
                {loading[id] ? (
                  <div className="space-y-2">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="h-4 bg-secondary/70 rounded animate-pulse" style={{ width: `${70 + Math.random() * 25}%`, animationDelay: `${i * 0.15}s` }} />
                    ))}
                    <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-violet-500 animate-pulse" />
                      AI is analysing your health data...
                    </p>
                  </div>
                ) : insights[id] ? (
                  <div className="prose prose-sm max-w-none text-foreground">
                    <ul className="space-y-0.5 list-none p-0">
                      {formatInsightText(insights[id])}
                    </ul>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-violet-50 flex items-center justify-center mb-3">
                      <Icon className="w-7 h-7 text-violet-400" />
                    </div>
                    <p className="font-medium text-muted-foreground">Click Generate to get your {label.toLowerCase()}</p>
                    <p className="text-xs text-muted-foreground/70 mt-1">Powered by Llama 3.3 70B via Groq</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === "chat" && (
        <div className="bg-white rounded-2xl border border-border/50 shadow-sm overflow-hidden flex flex-col h-[560px] animate-in">
          <div className="p-4 border-b border-border/50 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-violet-100 flex items-center justify-center">
              <Bot className="w-4 h-4 text-violet-600" />
            </div>
            <div>
              <p className="font-semibold text-sm">MediTrack AI Assistant</p>
              <p className="text-xs text-muted-foreground">Ask about symptoms, medications, or health topics</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-slow" />
              <span className="text-xs text-muted-foreground">Online</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-violet-50 flex items-center justify-center mb-4">
                  <Bot className="w-8 h-8 text-violet-400" />
                </div>
                <p className="font-medium">Ask me anything about your health</p>
                <p className="text-sm text-muted-foreground mt-1 max-w-xs">I can help you understand symptoms, explain medications, or help you prepare for your next doctor visit.</p>
                <div className="grid grid-cols-1 gap-2 mt-5 w-full max-w-xs">
                  {["What could cause recurring headaches?", "What should I know about Metformin?", "How do I prepare for a cardiology appointment?"].map(q => (
                    <button key={q} onClick={() => { handleInputChange({ target: { value: q } } as React.ChangeEvent<HTMLInputElement>); }} className="text-left text-sm px-3 py-2 bg-secondary hover:bg-secondary/70 rounded-xl transition-colors">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map(m => (
              <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && (
                  <div className="w-7 h-7 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5 text-violet-600" />
                  </div>
                )}
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : "bg-secondary text-foreground rounded-tl-sm"}`}>
                  {m.content}
                </div>
                {m.role === "user" && (
                  <div className="w-7 h-7 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5 text-primary" />
                  </div>
                )}
              </div>
            ))}
            {chatLoading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-3.5 h-3.5 text-violet-600" />
                </div>
                <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1">
                  {[0, 1, 2].map(i => (
                    <span key={i} className="w-2 h-2 rounded-full bg-muted-foreground/50 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-border/50">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                value={input}
                onChange={handleInputChange}
                placeholder="Ask about your health..."
                className="form-input flex-1"
                disabled={chatLoading}
              />
              <button type="submit" disabled={chatLoading || !input.trim()} className="btn-primary px-4">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

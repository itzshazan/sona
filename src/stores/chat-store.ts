import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AgentType =
  | "auto"
  | "summarizer"
  | "fact-checker"
  | "critic"
  | "gap-finder"
  | "comparison"
  | "literature";

export type UserLevel = "undergraduate" | "phd" | "industry";

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  agent?: AgentType;
  agentName?: string;
  timestamp: string;
  meta?: {
    key_used: string;
    failover_triggered: boolean;
    tokens_used: number;
    latency_ms: number;
    model: string;
  };
  routerInfo?: {
    confidence: number;
    reason: string;
  };
  isLoading?: boolean;
}

interface ChatState {
  messages: ChatMessage[];
  selectedAgent: AgentType;
  userLevel: UserLevel;
  isTyping: boolean;
  activePaperId: string | null;

  // Actions
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, updates: Partial<ChatMessage>) => void;
  clearMessages: () => void;
  setSelectedAgent: (agent: AgentType) => void;
  setUserLevel: (level: UserLevel) => void;
  setIsTyping: (typing: boolean) => void;
  setActivePaper: (paperId: string | null) => void;
  sendMessage: (content: string) => Promise<void>;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
  messages: [],
  selectedAgent: "auto",
  userLevel: "phd",
  isTyping: false,
  activePaperId: null,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, updates) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, ...updates } : m
      ),
    })),

  clearMessages: () => set({ messages: [] }),

  setSelectedAgent: (agent) => set({ selectedAgent: agent }),

  setUserLevel: (level) => set({ userLevel: level }),

  setIsTyping: (typing) => set({ isTyping: typing }),

  setActivePaper: (paperId) => set({ activePaperId: paperId }),

  sendMessage: async (content) => {
    const { selectedAgent, userLevel, activePaperId, addMessage, setIsTyping, updateMessage } =
      get();

    // Add user message
    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}_user`,
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMsg);

    // Add placeholder assistant message
    const assistantId = `msg_${Date.now()}_assistant`;
    const placeholderMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      agent: selectedAgent,
      timestamp: new Date().toISOString(),
      isLoading: true,
    };
    addMessage(placeholderMsg);
    setIsTyping(true);

    try {
      // Build paper context from papers store if activePaperId is set
      let paperContext: string | undefined;
      if (activePaperId) {
        try {
          const { usePapersStore } = await import("@/stores/papers-store");
          const paper = usePapersStore.getState().papers.find((p) => p.id === activePaperId);
          if (paper) {
            paperContext = `Paper: "${paper.title}"\nAbstract: ${paper.abstract}\nSections: ${paper.sections.join(", ")}`;
          }
        } catch {
          // papers store not available
        }
      }

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: content,
          agent: selectedAgent,
          userLevel,
          ...(paperContext ? { paperContext } : {}),
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();

      updateMessage(assistantId, {
        content: data.response,
        agent: data.agent,
        agentName: data.agentName,
        meta: data.meta,
        routerInfo: data.router,
        isLoading: false,
      });
    } catch {
      updateMessage(assistantId, {
        content:
          "I'm sorry, I couldn't process your request right now. Please check your API key configuration or try again later.",
        isLoading: false,
      });
    } finally {
      setIsTyping(false);
    }
  },
}),
    {
      name: "synora-chat",
      partialize: (state) => ({
        messages: state.messages.filter((m) => !m.isLoading),
        selectedAgent: state.selectedAgent,
        userLevel: state.userLevel,
        activePaperId: state.activePaperId,
      }),
    }
  )
);

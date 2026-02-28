import { create } from "zustand";

export type WorkflowNodeStatus = "completed" | "running" | "pending" | "error";

export interface WorkflowNode {
  id: string;
  label: string;
  type: string;
  status: WorkflowNodeStatus;
  detail?: string;
  metrics?: {
    model?: string;
    tokens_used?: number;
    latency_ms?: number;
    key_used?: string;
    failover_triggered?: boolean;
    chunks?: number;
    embedding_dim?: number;
  };
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  isRunning: boolean;

  // Actions
  setNodes: (nodes: WorkflowNode[]) => void;
  setEdges: (edges: WorkflowEdge[]) => void;
  updateNodeStatus: (id: string, status: WorkflowNodeStatus) => void;
  selectNode: (id: string | null) => void;
  setRunning: (running: boolean) => void;
  resetWorkflow: () => void;
}

const defaultNodes: WorkflowNode[] = [
  {
    id: "upload",
    label: "PDF Upload",
    type: "input",
    status: "completed",
    detail: "attention-is-all-you-need.pdf",
    metrics: { chunks: 24 },
  },
  {
    id: "extract",
    label: "Text Extraction",
    type: "process",
    status: "completed",
    detail: "9,842 words extracted",
    metrics: { latency_ms: 1200 },
  },
  {
    id: "chunk",
    label: "Chunking",
    type: "process",
    status: "completed",
    detail: "24 chunks (512 tokens, 50 overlap)",
    metrics: { chunks: 24 },
  },
  {
    id: "embed",
    label: "Embedding",
    type: "process",
    status: "completed",
    detail: "text-embedding-004",
    metrics: { embedding_dim: 768, latency_ms: 3200 },
  },
  {
    id: "agent",
    label: "Agent Query",
    type: "agent",
    status: "completed",
    detail: "Router → Summarizer",
    metrics: {
      model: "gemini-pro",
      tokens_used: 1847,
      latency_ms: 2100,
      key_used: "KEY_1",
      failover_triggered: false,
    },
  },
  {
    id: "validate",
    label: "Validation",
    type: "output",
    status: "completed",
    detail: "Confidence: 0.94",
    metrics: {
      model: "gemini-pro",
      tokens_used: 952,
      latency_ms: 1800,
      key_used: "KEY_3",
      failover_triggered: false,
    },
  },
];

const defaultEdges: WorkflowEdge[] = [
  { id: "e-upload-extract", source: "upload", target: "extract" },
  { id: "e-extract-chunk", source: "extract", target: "chunk" },
  { id: "e-chunk-embed", source: "chunk", target: "embed" },
  { id: "e-embed-agent", source: "embed", target: "agent" },
  { id: "e-agent-validate", source: "agent", target: "validate" },
];

export const useWorkflowStore = create<WorkflowState>((set) => ({
  nodes: defaultNodes,
  edges: defaultEdges,
  selectedNodeId: null,
  isRunning: false,

  setNodes: (nodes) => set({ nodes }),

  setEdges: (edges) => set({ edges }),

  updateNodeStatus: (id, status) =>
    set((state) => ({
      nodes: state.nodes.map((n) =>
        n.id === id ? { ...n, status } : n
      ),
    })),

  selectNode: (id) => set({ selectedNodeId: id }),

  setRunning: (running) => set({ isRunning: running }),

  resetWorkflow: () =>
    set({
      nodes: defaultNodes.map((n) => ({ ...n, status: "pending" as const })),
      selectedNodeId: null,
      isRunning: false,
    }),
}));

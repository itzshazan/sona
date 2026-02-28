"use client";

import { useCallback, useEffect, useMemo } from "react";
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  NodeProps,
  Handle,
  Position,
} 
from "reactflow";
// @ts-expect-error -- CSS module resolved at runtime by bundler
import "reactflow/dist/style.css";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload,
  FileText,
  Layers,
  Database,
  Brain,
  ShieldCheck,
  X,
  Clock,
  Zap,
  Hash,
  RotateCcw,
  Play,
  Loader2,
} from "lucide-react";
import {
  useWorkflowStore,
  type WorkflowNode as WFNode,
  type WorkflowNodeStatus,
} from "@/stores/workflow-store";

// Map store node IDs to visual config
const nodeVisuals: Record<string, {
  icon: React.ElementType;
  position: { x: number; y: number };
  colors: Record<WorkflowNodeStatus, { border: string; bg: string; iconBg: string; iconColor: string }>;
}> = {
  upload: {
    icon: Upload,
    position: { x: 250, y: 0 },
    colors: {
      completed: { border: "border-green-500/30", bg: "bg-green-500/5", iconBg: "bg-green-500/10", iconColor: "text-green-400" },
      running: { border: "border-green-500/50 animate-pulse", bg: "bg-green-500/10", iconBg: "bg-green-500/15", iconColor: "text-green-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
  extract: {
    icon: FileText,
    position: { x: 250, y: 120 },
    colors: {
      completed: { border: "border-blue-500/30", bg: "bg-blue-500/5", iconBg: "bg-blue-500/10", iconColor: "text-blue-400" },
      running: { border: "border-blue-500/50 animate-pulse", bg: "bg-blue-500/10", iconBg: "bg-blue-500/15", iconColor: "text-blue-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
  chunk: {
    icon: Layers,
    position: { x: 250, y: 240 },
    colors: {
      completed: { border: "border-blue-500/30", bg: "bg-blue-500/5", iconBg: "bg-blue-500/10", iconColor: "text-blue-400" },
      running: { border: "border-blue-500/50 animate-pulse", bg: "bg-blue-500/10", iconBg: "bg-blue-500/15", iconColor: "text-blue-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
  embed: {
    icon: Database,
    position: { x: 250, y: 360 },
    colors: {
      completed: { border: "border-blue-500/30", bg: "bg-blue-500/5", iconBg: "bg-blue-500/10", iconColor: "text-blue-400" },
      running: { border: "border-blue-500/50 animate-pulse", bg: "bg-blue-500/10", iconBg: "bg-blue-500/15", iconColor: "text-blue-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
  agent: {
    icon: Brain,
    position: { x: 150, y: 500 },
    colors: {
      completed: { border: "border-purple-500/30", bg: "bg-purple-500/5", iconBg: "bg-purple-500/10", iconColor: "text-purple-400" },
      running: { border: "border-purple-500/50 animate-pulse", bg: "bg-purple-500/10", iconBg: "bg-purple-500/15", iconColor: "text-purple-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
  validate: {
    icon: ShieldCheck,
    position: { x: 350, y: 500 },
    colors: {
      completed: { border: "border-amber-500/30", bg: "bg-amber-500/5", iconBg: "bg-amber-500/10", iconColor: "text-amber-400" },
      running: { border: "border-amber-500/50 animate-pulse", bg: "bg-amber-500/10", iconBg: "bg-amber-500/15", iconColor: "text-amber-400" },
      pending: { border: "border-gray-700/30", bg: "bg-gray-800/5", iconBg: "bg-gray-700/10", iconColor: "text-gray-500" },
      error: { border: "border-red-500/30", bg: "bg-red-500/5", iconBg: "bg-red-500/10", iconColor: "text-red-400" },
    },
  },
};

const statusEmoji: Record<WorkflowNodeStatus, string> = {
  completed: "✅",
  running: "⏳",
  pending: "⬜",
  error: "❌",
};

// Custom node component
function DAGNode({ data }: NodeProps) {
  const IconComponent = data.icon;
  return (
    <div
      className={`rounded-xl border px-4 py-3 min-w-[180px] backdrop-blur-sm transition-all cursor-pointer ${data.borderColor} ${data.bgColor}`}
      onClick={() => data.onSelect?.(data)}
    >
      <Handle type="target" position={Position.Top} className="!bg-purple-primary !w-2 !h-2 !border-0" />
      <div className="flex items-center gap-2 mb-1.5">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${data.iconBg}`}>
          <IconComponent className={`h-3.5 w-3.5 ${data.iconColor}`} />
        </div>
        <span className="text-xs font-semibold text-t-primary">{data.label}</span>
      </div>
      <div className="text-[10px] text-t-secondary">{data.statusText}</div>
      {data.detail && (
        <div className="text-[10px] text-t-muted mt-0.5">{data.detail}</div>
      )}
      <Handle type="source" position={Position.Bottom} className="!bg-purple-primary !w-2 !h-2 !border-0" />
    </div>
  );
}

const nodeTypes = { dagNode: DAGNode };

const edgeColorMap: Record<string, string> = {
  upload: "#22c55e",
  extract: "#3b82f6",
  chunk: "#3b82f6",
  embed: "#3b82f6",
  agent: "#7c3aed",
  validate: "#f59e0b",
};

export default function WorkflowPage() {
  const {
    nodes: storeNodes,
    edges: storeEdges,
    selectedNodeId,
    isRunning,
    selectNode,
    resetWorkflow,
    setRunning,
    updateNodeStatus,
  } = useWorkflowStore();

  // Derive ReactFlow nodes from store
  const rfNodes: Node[] = useMemo(() => {
    return storeNodes.map((wfNode) => {
      const vis = nodeVisuals[wfNode.id];
      const colors = vis?.colors[wfNode.status] ?? nodeVisuals.extract.colors.pending;
      const icon = vis?.icon ?? FileText;
      return {
        id: wfNode.id,
        type: "dagNode",
        position: vis?.position ?? { x: 250, y: 0 },
        data: {
          label: wfNode.label,
          icon,
          statusText: `${statusEmoji[wfNode.status]} ${wfNode.status.charAt(0).toUpperCase() + wfNode.status.slice(1)}`,
          detail: wfNode.detail,
          borderColor: colors.border,
          bgColor: colors.bg,
          iconBg: colors.iconBg,
          iconColor: colors.iconColor,
          nodeType: wfNode.type,
          metrics: wfNode.metrics,
          onSelect: (data: Record<string, unknown>) => selectNode(wfNode.id),
        },
      };
    });
  }, [storeNodes, selectNode]);

  // Derive ReactFlow edges from store
  const rfEdges: Edge[] = useMemo(() => {
    return storeEdges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      animated: true,
      style: { stroke: edgeColorMap[e.source] ?? "#3b82f6", strokeWidth: 2 },
    }));
  }, [storeEdges]);

  const [nodes, setNodes, onNodesChange] = useNodesState(rfNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(rfEdges);

  // Keep ReactFlow in sync when store changes
  // useNodesState/useEdgesState cache initial values, so we sync on store changes
  useEffect(() => { setNodes(rfNodes); }, [rfNodes, setNodes]);
  useEffect(() => { setEdges(rfEdges); }, [rfEdges, setEdges]);

  const selectedStoreNode = storeNodes.find((n) => n.id === selectedNodeId);
  const selectedVisuals = selectedNodeId ? nodeVisuals[selectedNodeId] : null;

  // Simulate running workflow
  const handleRerun = useCallback(async () => {
    resetWorkflow();
    setRunning(true);
    const order = ["upload", "extract", "chunk", "embed", "agent", "validate"];
    for (const nodeId of order) {
      updateNodeStatus(nodeId, "running");
      await new Promise((r) => setTimeout(r, 800));
      updateNodeStatus(nodeId, "completed");
    }
    setRunning(false);
  }, [resetWorkflow, setRunning, updateNodeStatus]);

  return (
    <div className="h-screen flex relative">
      {/* DAG Canvas */}
      <div className="flex-1 relative">
        <div className="absolute top-4 left-4 z-10">
          <h1 className="text-lg font-bold text-t-primary flex items-center gap-2">
            <Zap className="h-4 w-4 text-purple-light" />
            Workflow DAG
          </h1>
          <p className="text-xs text-t-muted mt-0.5">
            Click any node to see details
          </p>
        </div>

        {/* Controls */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          <button
            onClick={resetWorkflow}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-purple-primary/20 bg-surface/80 text-xs text-t-secondary hover:text-t-primary hover:border-purple-primary/40 transition-all disabled:opacity-40"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
          <button
            onClick={handleRerun}
            disabled={isRunning}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-primary/20 border border-purple-primary/30 text-xs text-purple-light hover:bg-purple-primary/30 transition-all disabled:opacity-40"
          >
            {isRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {isRunning ? "Running..." : "Re-run"}
          </button>
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          className="bg-background"
          minZoom={0.5}
          maxZoom={2}
        >
          <Background color="#1a1a3a" gap={20} size={1} />
          <Controls
            className="!bg-[#0a0a1a] !border-purple-primary/20 !rounded-xl"
            style={{ button: { backgroundColor: "#0a0a1a", color: "#a78bfa", borderColor: "rgba(124,58,237,0.2)" } } as any}
          />
          <MiniMap
            nodeColor={(node) => {
              const d = node.data;
              if (d.nodeType === "input") return "#22c55e";
              if (d.nodeType === "agent") return "#7c3aed";
              if (d.nodeType === "output") return "#f59e0b";
              return "#3b82f6";
            }}
            maskColor="rgba(5, 5, 16, 0.8)"
            className="!bg-[#0a0a1a] !border-purple-primary/20 !rounded-xl"
          />
        </ReactFlow>
      </div>

      {/* Details Panel */}
      <AnimatePresence>
        {selectedStoreNode && selectedVisuals && (
          <motion.div
            initial={{ x: 400, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 400, opacity: 0 }}
            transition={{ type: "spring", damping: 25 }}
            className="w-[340px] border-l border-border-theme bg-background overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-semibold text-t-primary">
                  Node Details
                </h3>
                <button
                  onClick={() => selectNode(null)}
                  className="p-1 rounded-lg text-t-muted hover:text-t-primary hover:bg-purple-primary/10 transition-all"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Node info */}
              <div className="space-y-4">
                <div className="rounded-xl border border-border-theme bg-surface p-4">
                  <div className="flex items-center gap-2 mb-3">
                    {(() => {
                      const Icon = selectedVisuals.icon;
                      const colors = selectedVisuals.colors[selectedStoreNode.status];
                      return (
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${colors.iconBg}`}>
                          <Icon className={`h-4 w-4 ${colors.iconColor}`} />
                        </div>
                      );
                    })()}
                    <div>
                      <div className="text-sm font-medium text-t-primary">
                        {selectedStoreNode.label}
                      </div>
                      <div className="text-[10px] text-t-muted uppercase">
                        {selectedStoreNode.type} node
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      selectedStoreNode.status === "completed" ? "bg-green-500/10 text-green-400" :
                      selectedStoreNode.status === "running" ? "bg-blue-500/10 text-blue-400" :
                      selectedStoreNode.status === "error" ? "bg-red-500/10 text-red-400" :
                      "bg-gray-500/10 text-gray-400"
                    }`}>
                      {statusEmoji[selectedStoreNode.status]} {selectedStoreNode.status}
                    </span>
                  </div>
                  {selectedStoreNode.detail && (
                    <div className="text-xs text-t-muted mt-2">
                      {selectedStoreNode.detail}
                    </div>
                  )}
                </div>

                {/* Metrics */}
                {selectedStoreNode.metrics && (
                  <div className="rounded-xl border border-border-theme bg-surface p-4">
                    <h4 className="text-xs font-medium text-t-secondary mb-3">
                      METRICS
                    </h4>
                    <div className="space-y-2.5">
                      {Object.entries(selectedStoreNode.metrics).map(([key, value]) => (
                        <div
                          key={key}
                          className="flex items-center justify-between"
                        >
                          <span className="text-xs text-t-muted">
                            {key.replace(/_/g, " ")}
                          </span>
                          <span className="text-xs text-t-primary font-mono">
                            {String(value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Fork button */}
                <button
                  onClick={() => {
                    resetWorkflow();
                    selectNode(null);
                  }}
                  className="w-full py-2.5 rounded-xl border border-purple-primary/20 text-sm text-purple-light hover:bg-purple-primary/10 transition-all"
                >
                  Fork Workflow
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

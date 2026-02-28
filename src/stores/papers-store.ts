import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface Paper {
  id: string;
  filename: string;
  title: string;
  abstract: string;
  sections: string[];
  status: "processing" | "ready" | "error";
  uploadedAt: string;
  wordCount: number;
  totalChunks: number;
  confidence: number;
  retractionStatus: "clean" | "retracted" | "unknown";
  doi?: string;
}

interface PapersState {
  papers: Paper[];
  selectedPaperId: string | null;
  isUploading: boolean;
  uploadProgress: number;

  // Actions
  addPaper: (paper: Paper) => void;
  removePaper: (id: string) => void;
  updatePaper: (id: string, updates: Partial<Paper>) => void;
  selectPaper: (id: string | null) => void;
  setUploading: (uploading: boolean) => void;
  setUploadProgress: (progress: number) => void;
}

export const usePapersStore = create<PapersState>()(
  persist(
    (set) => ({
  papers: [
    {
      id: "paper_1",
      filename: "attention-is-all-you-need.pdf",
      title: "Attention Is All You Need",
      abstract:
        "We propose a new simple network architecture, the Transformer, based solely on attention mechanisms...",
      sections: [
        "1. Introduction",
        "2. Background",
        "3. Model Architecture",
        "4. Why Self-Attention",
        "5. Training",
        "6. Results",
        "7. Conclusion",
      ],
      status: "ready",
      uploadedAt: "2024-01-15T10:30:00Z",
      wordCount: 9842,
      totalChunks: 24,
      confidence: 0.94,
      retractionStatus: "clean",
      doi: "10.48550/arXiv.1706.03762",
    },
    {
      id: "paper_2",
      filename: "bert-pretraining.pdf",
      title: "BERT: Pre-training of Deep Bidirectional Transformers",
      abstract:
        "We introduce a new language representation model called BERT, which stands for Bidirectional Encoder Representations from Transformers...",
      sections: [
        "1. Introduction",
        "2. Related Work",
        "3. BERT",
        "4. Experiments",
        "5. Ablation Studies",
        "6. Conclusion",
      ],
      status: "ready",
      uploadedAt: "2024-01-16T14:20:00Z",
      wordCount: 12450,
      totalChunks: 32,
      confidence: 0.91,
      retractionStatus: "clean",
      doi: "10.48550/arXiv.1810.04805",
    },
    {
      id: "paper_3",
      filename: "gpt2-language-models.pdf",
      title: "Language Models are Unsupervised Multitask Learners",
      abstract:
        "Natural language processing tasks such as question answering, machine translation, reading comprehension, and summarization...",
      sections: [
        "1. Introduction",
        "2. Approach",
        "3. Experiments",
        "4. Generalization vs Memorization",
        "5. Related Work",
        "6. Discussion",
      ],
      status: "ready",
      uploadedAt: "2024-01-17T09:15:00Z",
      wordCount: 8763,
      totalChunks: 22,
      confidence: 0.88,
      retractionStatus: "clean",
      doi: "10.48550/arXiv.1906.08237",
    },
    {
      id: "paper_4",
      filename: "resnet-deep-residual.pdf",
      title: "Deep Residual Learning for Image Recognition",
      abstract:
        "Deeper neural networks are more difficult to train. We present a residual learning framework to ease the training...",
      sections: [
        "1. Introduction",
        "2. Related Work",
        "3. Deep Residual Learning",
        "4. Experiments",
        "5. Conclusion",
      ],
      status: "ready",
      uploadedAt: "2024-01-18T16:45:00Z",
      wordCount: 7340,
      totalChunks: 18,
      confidence: 0.96,
      retractionStatus: "clean",
      doi: "10.48550/arXiv.1512.03385",
    },
    {
      id: "paper_5",
      filename: "gan-adversarial-nets.pdf",
      title: "Generative Adversarial Networks",
      abstract:
        "We propose a new framework for estimating generative models via an adversarial process...",
      sections: [
        "1. Introduction",
        "2. Related Work",
        "3. Adversarial Nets",
        "4. Theoretical Results",
        "5. Experiments",
        "6. Advantages and Disadvantages",
        "7. Conclusions",
      ],
      status: "ready",
      uploadedAt: "2024-01-19T11:30:00Z",
      wordCount: 6890,
      totalChunks: 16,
      confidence: 0.92,
      retractionStatus: "clean",
    },
  ],
  selectedPaperId: null,
  isUploading: false,
  uploadProgress: 0,

  addPaper: (paper) =>
    set((state) => ({ papers: [...state.papers, paper] })),

  removePaper: (id) =>
    set((state) => ({
      papers: state.papers.filter((p) => p.id !== id),
      selectedPaperId: state.selectedPaperId === id ? null : state.selectedPaperId,
    })),

  updatePaper: (id, updates) =>
    set((state) => ({
      papers: state.papers.map((p) =>
        p.id === id ? { ...p, ...updates } : p
      ),
    })),

  selectPaper: (id) => set({ selectedPaperId: id }),

  setUploading: (uploading) => set({ isUploading: uploading }),

  setUploadProgress: (progress) => set({ uploadProgress: progress }),
}),
    {
      name: "synora-papers",
      partialize: (state) => ({ papers: state.papers, selectedPaperId: state.selectedPaperId }),
    }
  )
);

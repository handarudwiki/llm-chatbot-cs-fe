export interface SourceReference {
  documentId: string;
  documentName: string;
  chunkIndex: number;
}

export interface ProductRecommendation {
  productId: string;
  productName: string;
  price: number;
  availabilityStatus: string;
}

export interface ChatResponse {
  message: string;
  sourceReferences?: SourceReference[];
  recommendations?: ProductRecommendation[];
  escalationOffered?: boolean;
  language: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  recommendations?: ProductRecommendation[];
}

export interface SessionHistory {
  id: string;
  customerId: string;
  createdAt: string;
  updatedAt: string;
  messages: {
    id: string;
    role: string;
    content: string;
    metadata: unknown;
    createdAt: string;
  }[];
}

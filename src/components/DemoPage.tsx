import { useState, useRef, useEffect, useCallback } from 'react';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { LoadingIndicator } from './LoadingIndicator';
import type { ChatMessage, ProductRecommendation } from '../types';

// --- Static demo data ---

const DEMO_PRODUCTS: ProductRecommendation[] = [
  { productId: 'p1', productName: 'Wireless Earbuds Pro', price: 79.99, availabilityStatus: 'in_stock' },
  { productId: 'p2', productName: 'Smart Watch X200', price: 199.99, availabilityStatus: 'in_stock' },
  { productId: 'p3', productName: 'USB-C Hub 7-in-1', price: 34.99, availabilityStatus: 'low_stock' },
  { productId: 'p4', productName: 'Noise Cancelling Headphones', price: 149.99, availabilityStatus: 'out_of_stock' },
  { productId: 'p5', productName: 'Portable Charger 20000mAh', price: 29.99, availabilityStatus: 'in_stock' },
];

interface DemoResponse {
  text: string;
  recommendations?: ProductRecommendation[];
  delay?: number;
}

const DEMO_RESPONSES: Record<string, DemoResponse> = {
  'order': {
    text: '📦 Here\'s your order status:\n\n• Order #ORD-2024-8842\n• Status: Shipped\n• Placed: March 10, 2026\n• Carrier: FedEx\n• Tracking: TRK-9928374\n• Estimated delivery: March 19, 2026\n\nYour package is currently in transit from the distribution center in Chicago, IL.',
  },
  'track': {
    text: '🚚 Shipment tracking for TRK-9928374:\n\n• Carrier: FedEx\n• Status: In Transit\n• Current location: Chicago, IL\n• Estimated delivery: March 19, 2026\n\nLast update: Package departed Chicago sorting facility at 2:30 AM today.',
  },
  'stock': {
    text: '📊 Here\'s the stock info for Wireless Earbuds Pro:\n\n• Product: Wireless Earbuds Pro\n• Stock: 142 units\n• Status: In Stock\n• Price: $79.99\n\nWould you like to see similar products?',
    recommendations: DEMO_PRODUCTS.slice(0, 3),
  },
  'inventory': {
    text: '📊 Here\'s the stock info for Wireless Earbuds Pro:\n\n• Product: Wireless Earbuds Pro\n• Stock: 142 units\n• Status: In Stock\n• Price: $79.99\n\nWould you like to see similar products?',
    recommendations: DEMO_PRODUCTS.slice(0, 3),
  },
  'refund': {
    text: '💰 I\'ve initiated a refund for your order:\n\n• Refund ID: REF-2026-4421\n• Order: #ORD-2024-8842\n• Amount: $79.99\n• Status: Requested\n• Estimated processing: 7 business days\n\nYou\'ll receive an email confirmation shortly. The refund will be credited to your original payment method.',
  },
  'return': {
    text: '📬 Your return has been authorized:\n\n• Return Authorization: RA-8837291\n• Order: #ORD-2024-8842\n• Product: Wireless Earbuds Pro\n• Status: Authorized\n\nReturn instructions:\n1. Pack the item in its original packaging\n2. Print the prepaid shipping label (sent to your email)\n3. Drop off at any FedEx location\n4. Return must be received within 14 days',
  },
  'exchange': {
    text: '🔄 Your exchange has been processed:\n\n• Exchange ID: EXC-2026-1192\n• Return Authorization: RA-8837292\n• Original: Wireless Earbuds Pro\n• Replacement: Smart Watch X200 ✅ In Stock\n\nPlease follow the same return instructions. Your replacement will ship once we receive the original item.',
  },
  'recommend': {
    text: 'Based on your interest, here are some products you might like:',
    recommendations: DEMO_PRODUCTS,
  },
  'product': {
    text: 'Based on your interest, here are some products you might like:',
    recommendations: DEMO_PRODUCTS,
  },
  'faq': {
    text: '❓ Here are some frequently asked questions:\n\n**Q: What is your return policy?**\nA: You can return any item within 30 days of delivery for a full refund.\n\n**Q: How long does shipping take?**\nA: Standard shipping takes 5-7 business days. Express shipping takes 2-3 business days.\n\n**Q: Do you offer international shipping?**\nA: Yes, we ship to over 50 countries worldwide.',
  },
  'help': {
    text: 'I can help you with:\n\n• 📦 **Order tracking** — "Where is my order?"\n• 🚚 **Shipment status** — "Track my shipment"\n• 📊 **Stock availability** — "Is [product] in stock?"\n• 💰 **Refunds** — "I want a refund"\n• 📬 **Returns** — "How do I return an item?"\n• 🔄 **Exchanges** — "I want to exchange my product"\n• 🛍️ **Recommendations** — "Show me products"\n• ❓ **FAQs** — "What are your FAQs?"\n• 🗣️ **Escalation** — "Talk to a human"\n\nTry typing any of these!',
  },
  'human': {
    text: '🗣️ I understand you\'d like to speak with a human agent.\n\n• Escalation ID: ESC-2026-0093\n• Status: Connecting...\n• Estimated wait time: ~3 minutes\n• Queue position: 2\n\nYour full conversation history has been transferred to the agent. They\'ll have all the context they need to help you.',
  },
  'escalat': {
    text: '🗣️ I understand you\'d like to speak with a human agent.\n\n• Escalation ID: ESC-2026-0093\n• Status: Connecting...\n• Estimated wait time: ~3 minutes\n• Queue position: 2\n\nYour full conversation history has been transferred to the agent. They\'ll have all the context they need to help you.',
  },
  'hello': {
    text: 'Hello! 👋 Welcome to our AI Customer Service. I can help you with orders, shipments, returns, refunds, product info, and more.\n\nType "help" to see everything I can do!',
  },
  'hi': {
    text: 'Hi there! 👋 Welcome to our AI Customer Service. I can help you with orders, shipments, returns, refunds, product info, and more.\n\nType "help" to see everything I can do!',
  },
};

const DEFAULT_RESPONSE: DemoResponse = {
  text: 'I\'m not sure I understand that request. Here\'s what I can help with:\n\n• Order tracking\n• Shipment status\n• Stock/inventory lookup\n• Refunds & returns\n• Product recommendations\n• FAQs\n\nType "help" for more details!',
};

function findResponse(input: string): DemoResponse {
  const lower = input.toLowerCase();
  for (const [key, response] of Object.entries(DEMO_RESPONSES)) {
    if (lower.includes(key)) return response;
  }
  return DEFAULT_RESPONSE;
}

// --- Demo Chat ---

function DemoChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: 'Hello! 👋 Welcome to our AI Customer Service demo. I\'m powered by RAG + Gemini with tool-calling.\n\nType "help" to see what I can do, or try asking about orders, products, refunds, and more!',
      timestamp: new Date(),
    },
  ]);
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, loading, scrollToBottom]);

  function handleSend(text: string) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const response = findResponse(text);
    setTimeout(() => {
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.text,
        timestamp: new Date(),
        recommendations: response.recommendations,
      };
      setMessages((prev) => [...prev, botMsg]);
      setLoading(false);
    }, 800 + Math.random() * 700);
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2" role="log" aria-live="polite">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && <LoadingIndicator />}
        <div ref={endRef} />
      </div>
      <MessageInput onSend={handleSend} disabled={loading} />
    </div>
  );
}

// --- Feature cards ---

interface Feature {
  icon: string;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  { icon: '📄', title: 'Document Upload & RAG', description: 'Upload PDF/TXT/DOCX files. Documents are chunked, embedded via Gemini, and stored in Qdrant for semantic search.' },
  { icon: '🤖', title: 'AI Chat with Tool-Calling', description: 'Gemini model with registered tools for inventory, orders, shipments, refunds, and returns. The model decides which service to call.' },
  { icon: '📦', title: 'Order & Shipment Tracking', description: 'Full order lifecycle tracking (placed → delivered) and real-time shipment status with carrier info.' },
  { icon: '💰', title: 'Refund & Return Processing', description: 'Eligibility validation, return authorization, exchange with stock verification, and refund status tracking.' },
  { icon: '📊', title: 'Inventory Lookup', description: 'Real-time stock availability with quantity and status (in_stock, low_stock, out_of_stock).' },
  { icon: '🛍️', title: 'Product Recommendations', description: 'Up to 5 in-stock product suggestions based on category and conversation context.' },
  { icon: '❓', title: 'Auto-Generated FAQs', description: 'Gemini extracts Q&A pairs from uploaded documents. Admin can review, approve, or delete.' },
  { icon: '🌐', title: 'Multi-Language Support', description: '10 languages supported via Gemini translation. Auto-detects customer language and translates both ways.' },
  { icon: '🗣️', title: 'Human Agent Escalation', description: 'Auto-escalation after 3 failed attempts or on explicit request. Full conversation history transferred.' },
  { icon: '🛡️', title: 'Rate Limiting', description: 'Sliding window rate limiter: 60 req/min default, 10 req/min for heavy endpoints. IP blocking after repeated violations.' },
  { icon: '💬', title: 'Session Continuity', description: 'Conversation history persisted in PostgreSQL. Returning customers pick up where they left off.' },
  { icon: '🏗️', title: 'Tech Stack', description: 'React + Tailwind frontend, Bun + Express backend, PostgreSQL via Prisma, Qdrant vector DB, Google Gemini AI.' },
];

// --- Demo Page ---

type Tab = 'overview' | 'chat' | 'architecture';

export function DemoPage() {
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <div className="flex h-screen max-w-[1000px] mx-auto flex-col bg-white dark:bg-[#16171d]">
      {/* Header */}
      <header className="border-b border-border p-5 text-center">
        <h1 className="m-0 text-2xl font-semibold text-text-heading">AI Customer Service Chatbot</h1>
        <p className="mt-1 text-sm text-text">RAG-powered support with Gemini tool-calling, multi-language, and escalation</p>
        <nav className="mt-4 flex justify-center gap-1">
          {(['overview', 'chat', 'architecture'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-sm capitalize transition-colors ${
                tab === t
                  ? 'bg-accent text-white'
                  : 'text-text hover:bg-accent-bg'
              }`}
            >
              {t === 'chat' ? '💬 Live Demo' : t === 'architecture' ? '🏗️ Architecture' : '📋 Overview'}
            </button>
          ))}
        </nav>
      </header>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        {tab === 'overview' && <OverviewTab />}
        {tab === 'chat' && <DemoChat />}
        {tab === 'architecture' && <ArchitectureTab />}
      </div>
    </div>
  );
}

function OverviewTab() {
  return (
    <div className="p-6 space-y-8">
      {/* Hero */}
      <div className="text-center py-6">
        <div className="text-5xl mb-4">🤖</div>
        <h2 className="text-xl font-medium text-text-heading">Intelligent Customer Support</h2>
        <p className="mt-2 text-sm text-text max-w-lg mx-auto">
          An AI chatbot that answers questions from your company docs, tracks orders, processes refunds,
          recommends products, and escalates to humans — all through natural conversation.
        </p>
        <button
          onClick={() => window.location.hash = '#/demo'}
          className="mt-4 inline-block rounded-lg bg-accent px-6 py-2.5 text-sm text-white hover:opacity-90"
        >
          Try the Live Demo →
        </button>
      </div>

      {/* Features grid */}
      <div>
        <h2 className="text-lg font-medium text-text-heading mb-4 text-center">Features</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-xl border border-border p-4 hover:border-accent-border transition-colors">
              <div className="text-2xl mb-2">{f.icon}</div>
              <h3 className="text-sm font-medium text-text-heading">{f.title}</h3>
              <p className="mt-1 text-xs text-text leading-relaxed">{f.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* API Endpoints */}
      <div>
        <h2 className="text-lg font-medium text-text-heading mb-4 text-center">API Endpoints</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="border-b border-border text-text-heading">
                <th className="py-2 px-3 font-medium">Method</th>
                <th className="py-2 px-3 font-medium">Endpoint</th>
                <th className="py-2 px-3 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="text-text">
              {[
                ['POST', '/api/chat/message', 'Send a chat message'],
                ['GET', '/api/chat/history/:customerId', 'Get conversation history'],
                ['POST', '/api/documents/upload', 'Upload a document (PDF/TXT/DOCX)'],
                ['GET', '/api/inventory/:productId', 'Get stock info'],
                ['GET', '/api/shipments/:trackingNumber', 'Get shipment status'],
                ['GET', '/api/orders/:orderId', 'Get order lifecycle'],
                ['POST', '/api/refunds', 'Create refund request'],
                ['GET', '/api/refunds/:refundId', 'Get refund status'],
                ['POST', '/api/returns', 'Create return request'],
                ['POST', '/api/exchanges', 'Create exchange request'],
                ['GET', '/api/returns/:returnId', 'Get return status'],
                ['GET', '/api/faqs', 'List FAQ entries'],
                ['PATCH', '/api/faqs/:faqId/approve', 'Approve FAQ entry'],
              ].map(([method, path, desc]) => (
                <tr key={path} className="border-b border-border/50">
                  <td className="py-2 px-3">
                    <span className={`rounded px-1.5 py-0.5 text-xs font-mono ${
                      method === 'GET' ? 'bg-green-500/15 text-green-600' :
                      method === 'POST' ? 'bg-blue-500/15 text-blue-600' :
                      'bg-yellow-500/15 text-yellow-600'
                    }`}>{method}</span>
                  </td>
                  <td className="py-2 px-3 font-mono text-xs">{path}</td>
                  <td className="py-2 px-3">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ArchitectureTab() {
  return (
    <div className="p-6 space-y-6">
      <h2 className="text-lg font-medium text-text-heading text-center">System Architecture</h2>

      {/* Flow diagram using boxes */}
      <div className="space-y-4">
        <div className="rounded-xl border border-border p-4">
          <h3 className="text-sm font-medium text-text-heading mb-3">Request Flow</h3>
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            {[
              '👤 Customer',
              '→',
              '⚛️ React UI',
              '→',
              '🛡️ Rate Limiter',
              '→',
              '🌐 Translation',
              '→',
              '💬 Session Manager',
              '→',
              '❓ FAQ Check',
              '→',
              '🔍 RAG Pipeline',
              '→',
              '🤖 Gemini + Tools',
              '→',
              '💬 Response',
            ].map((step, i) => (
              <span
                key={i}
                className={step === '→' ? 'text-accent' : 'rounded-lg bg-accent-bg border border-accent-border px-2.5 py-1.5'}
              >
                {step}
              </span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium text-text-heading mb-2">Frontend</h3>
            <ul className="text-xs text-text space-y-1">
              <li>• React 19 + TypeScript</li>
              <li>• Tailwind CSS v4</li>
              <li>• Vite 8 dev server</li>
              <li>• Chat UI with message bubbles</li>
              <li>• Admin panel for doc upload & FAQ management</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium text-text-heading mb-2">Backend</h3>
            <ul className="text-xs text-text space-y-1">
              <li>• Bun runtime + Express</li>
              <li>• TypeScript throughout</li>
              <li>• Prisma ORM → PostgreSQL</li>
              <li>• Qdrant vector database</li>
              <li>• Google Gemini AI (chat, embeddings, translation)</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium text-text-heading mb-2">AI / RAG Pipeline</h3>
            <ul className="text-xs text-text space-y-1">
              <li>• Document chunking (~500 tokens, 50 overlap)</li>
              <li>• Gemini embedding-001 for vectors</li>
              <li>• Qdrant cosine similarity search</li>
              <li>• Top-k retrieval with 0.7 threshold</li>
              <li>• Gemini tool-calling for service invocation</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border p-4">
            <h3 className="text-sm font-medium text-text-heading mb-2">Services (Gemini Tools)</h3>
            <ul className="text-xs text-text space-y-1">
              <li>• Inventory Service — stock lookup</li>
              <li>• Shipment Service — tracking status</li>
              <li>• Order Service — lifecycle tracking</li>
              <li>• Refund Service — eligibility + processing</li>
              <li>• Return Service — authorization + exchanges</li>
            </ul>
          </div>
        </div>

        <div className="rounded-xl border border-border p-4">
          <h3 className="text-sm font-medium text-text-heading mb-2">Cross-Cutting Concerns</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-text">
            <div>
              <span className="font-medium text-text-heading">Rate Limiting</span>
              <p>60 req/min default, 10 for heavy ops, IP blocking</p>
            </div>
            <div>
              <span className="font-medium text-text-heading">Translation</span>
              <p>10 languages, auto-detect, Gemini-powered</p>
            </div>
            <div>
              <span className="font-medium text-text-heading">Escalation</span>
              <p>Auto after 3 failures, explicit request, ticket fallback</p>
            </div>
            <div>
              <span className="font-medium text-text-heading">Testing</span>
              <p>80 unit tests, property-based testing with fast-check</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef, useCallback } from 'react';
import type { ChatMessage, ChatResponse, SessionHistory } from '../types';
import { apiGet, apiPost } from '../api/client';
import { MessageBubble } from './MessageBubble';
import { MessageInput } from './MessageInput';
import { LoadingIndicator } from './LoadingIndicator';

const CUSTOMER_ID = 'customer-1';

export function ChatContainer() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | undefined>();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  useEffect(() => {
    loadHistory();
  }, []);

  async function loadHistory() {
    try {
      const sessions = await apiGet<SessionHistory[]>(
        `/chat/history/${CUSTOMER_ID}`
      );
      if (sessions.length > 0) {
        const latest = sessions[sessions.length - 1];
        setSessionId(latest.id);
        const loaded: ChatMessage[] = latest.messages.map((m) => ({
          id: m.id,
          role: m.role as 'user' | 'assistant',
          content: m.content,
          timestamp: new Date(m.createdAt),
        }));
        setMessages(loaded);
      }
    } catch {
      // No history or API unavailable — start fresh
    }
  }

  async function handleSend(text: string) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);
    setError(null);

    try {
      const response = await apiPost<ChatResponse>('/chat/message', {
        customerId: CUSTOMER_ID,
        message: text,
        sessionId,
      });

      if (!sessionId) {
        const sessions = await apiGet<SessionHistory[]>(
          `/chat/history/${CUSTOMER_ID}`
        );
        if (sessions.length > 0) {
          setSessionId(sessions[sessions.length - 1].id);
        }
      }

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response.message,
        timestamp: new Date(),
        recommendations: response.recommendations,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setError('Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen max-w-[800px] mx-auto flex-col bg-white dark:bg-[#16171d]">
      <header className="border-b border-border p-4 text-center">
        <h1 className="m-0 text-xl font-medium text-text-heading">AI Customer Service</h1>
        <a href="#/admin" className="text-sm text-accent hover:underline">Admin Panel</a>
      </header>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto p-4" role="log" aria-live="polite">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {loading && <LoadingIndicator />}
        <div ref={messagesEndRef} />
      </div>
      {error && <div className="text-center text-red-600 p-2 text-sm" role="alert">{error}</div>}
      <MessageInput onSend={handleSend} disabled={loading} />
    </div>
  );
}

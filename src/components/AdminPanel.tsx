import { useState, useEffect, useRef } from 'react';
import { apiUpload, apiGet, apiPatch, apiDelete } from '../api/client';

interface UploadResult {
  documentId: string;
  chunksCreated: number;
}

interface FAQ {
  id: string;
  question: string;
  answer: string;
  sourceDocumentId: string;
  sourceChunkIndex: number;
  approved: boolean;
  createdAt: string;
}

export function AdminPanel() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<UploadResult | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [faqLoading, setFaqLoading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadFaqs();
  }, []);

  async function loadFaqs() {
    setFaqLoading(true);
    try {
      const data = await apiGet<FAQ[]>('/faqs');
      setFaqs(data);
    } catch {
      // ignore
    } finally {
      setFaqLoading(false);
    }
  }

  async function handleUpload() {
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    setUploadResult(null);
    try {
      const result = await apiUpload<UploadResult>('/documents/upload', file);
      setUploadResult(result);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      // Reload FAQs since upload triggers FAQ generation
      setTimeout(loadFaqs, 1000);
    } catch (err: any) {
      setUploadError(err?.error?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  }

  async function handleApprove(faqId: string) {
    try {
      const updated = await apiPatch<FAQ>(`/faqs/${faqId}/approve`);
      setFaqs((prev) => prev.map((f) => (f.id === faqId ? updated : f)));
    } catch {
      // ignore
    }
  }

  async function handleDeleteFaq(faqId: string) {
    try {
      await apiDelete(`/faqs/${faqId}`);
      setFaqs((prev) => prev.filter((f) => f.id !== faqId));
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex h-screen max-w-[900px] mx-auto flex-col bg-white dark:bg-[#16171d]">
      <header className="border-b border-border p-4 text-center">
        <h1 className="m-0 text-xl font-medium text-text-heading">Admin Panel</h1>
        <a href="#/" className="text-sm text-accent hover:underline">← Back to Chat</a>
      </header>

      <div className="flex-1 overflow-y-auto p-6 space-y-8">
        {/* Document Upload */}
        <section>
          <h2 className="text-lg font-medium text-text-heading mb-3">Upload Document</h2>
          <p className="text-sm text-text mb-4">
            Upload PDF, TXT, or DOCX files (max 50MB). Documents are chunked, embedded, and indexed for the chatbot to use as knowledge.
          </p>
          <div className="flex items-center gap-3">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,.docx,application/pdf,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="flex-1 text-sm text-text file:mr-3 file:rounded-lg file:border-0 file:bg-accent file:px-4 file:py-2 file:text-sm file:text-white file:cursor-pointer"
            />
            <button
              onClick={handleUpload}
              disabled={!file || uploading}
              className="rounded-lg bg-accent px-5 py-2 text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          {uploadResult && (
            <div className="mt-3 rounded-lg bg-green-500/10 border border-green-500/30 p-3 text-sm text-green-700 dark:text-green-400">
              Document uploaded. ID: {uploadResult.documentId} — {uploadResult.chunksCreated} chunks created.
            </div>
          )}
          {uploadError && (
            <div className="mt-3 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-600" role="alert">
              {uploadError}
            </div>
          )}
        </section>

        {/* FAQ Management */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-medium text-text-heading">FAQs</h2>
            <button onClick={loadFaqs} className="text-sm text-accent hover:underline">
              Refresh
            </button>
          </div>
          {faqLoading ? (
            <p className="text-sm text-text">Loading FAQs...</p>
          ) : faqs.length === 0 ? (
            <p className="text-sm text-text">No FAQs yet. Upload a document to auto-generate them.</p>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => (
                <div key={faq.id} className="rounded-lg border border-border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <p className="font-medium text-sm text-text-heading">{faq.question}</p>
                      <p className="mt-1 text-sm text-text">{faq.answer}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {faq.approved ? (
                        <span className="rounded px-2 py-0.5 text-xs bg-green-500/15 text-green-600">Approved</span>
                      ) : (
                        <button
                          onClick={() => handleApprove(faq.id)}
                          className="rounded px-2 py-0.5 text-xs bg-accent-bg text-accent border border-accent-border hover:opacity-80"
                        >
                          Approve
                        </button>
                      )}
                      <button
                        onClick={() => handleDeleteFaq(faq.id)}
                        className="rounded px-2 py-0.5 text-xs bg-red-500/10 text-red-600 hover:opacity-80"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

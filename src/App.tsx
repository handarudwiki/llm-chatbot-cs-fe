import { useState, useEffect } from 'react'
import { ChatContainer } from './components/ChatContainer'
import { AdminPanel } from './components/AdminPanel'
import { DemoPage } from './components/DemoPage'

function App() {
  const [page, setPage] = useState(window.location.hash);

  useEffect(() => {
    const onHash = () => setPage(window.location.hash);
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  if (page === '#/admin') return <AdminPanel />;
  if (page === '#/chat') return <ChatContainer />;
  if (page === '#/demo') return <DemoPage />;

  // Default to demo page for easy showcase
  return <DemoPage />;
}

export default App

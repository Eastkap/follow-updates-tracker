'use client';

import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { FeedList } from '@/components/feed/FeedList';
import { AddPersonModal } from '@/components/people/AddPersonModal';
import { useFeed } from '@/hooks/useFeed';

export default function Home() {
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useFeed();

  return (
    <div className="flex h-screen flex-col bg-white dark:bg-gray-950">
      <Header
        onAddPerson={() => setAddModalOpen(true)}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop sidebar */}
        <aside className="hidden w-60 shrink-0 border-r border-gray-200 dark:border-gray-800 md:block overflow-y-auto">
          <Sidebar onAddPerson={() => setAddModalOpen(true)} />
        </aside>

        {/* Mobile sidebar drawer */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden" onClick={() => setSidebarOpen(false)}>
            <div className="absolute inset-0 bg-black/40" />
            <aside
              className="absolute bottom-0 left-0 right-0 z-50 max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white dark:bg-gray-900 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mx-auto mt-2 h-1 w-10 rounded-full bg-gray-300 dark:bg-gray-600" />
              <Sidebar onAddPerson={() => { setAddModalOpen(true); setSidebarOpen(false); }} />
            </aside>
          </div>
        )}

        {/* Main feed */}
        <main className="flex-1 overflow-y-auto">
          <FeedList onAddPerson={() => setAddModalOpen(true)} />
        </main>
      </div>

      {addModalOpen && (
        <AddPersonModal onClose={() => setAddModalOpen(false)} />
      )}
    </div>
  );
}

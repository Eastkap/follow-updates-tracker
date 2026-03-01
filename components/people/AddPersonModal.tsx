'use client';

import { useState } from 'react';
import { nanoid } from 'nanoid';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/lib/store';
import { resolveRssUrl } from '@/lib/rss';
import type { Platform, PlatformLink } from '@/lib/types';

const PLATFORMS: { platform: Platform; label: string; placeholder: string }[] = [
  {
    platform: 'github',
    label: 'GitHub',
    placeholder: 'github.com/username',
  },
  {
    platform: 'youtube',
    label: 'YouTube',
    placeholder: '@handle or youtube.com/channel/UC...',
  },
  {
    platform: 'twitter',
    label: 'Twitter / X',
    placeholder: 'twitter.com/username or @username',
  },
  {
    platform: 'rss',
    label: 'RSS / Blog',
    placeholder: 'https://example.com/feed.xml',
  },
];

interface AddPersonModalProps {
  onClose: () => void;
}

export function AddPersonModal({ onClose }: AddPersonModalProps) {
  const addPerson = useStore((s) => s.addPerson);
  const [name, setName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [platformInputs, setPlatformInputs] = useState<Record<Platform, string>>({
    github: '',
    youtube: '',
    twitter: '',
    rss: '',
  });
  const [error, setError] = useState('');

  function handleSubmit() {
    if (!name.trim()) {
      setError('Name is required.');
      return;
    }

    const links: PlatformLink[] = [];
    for (const { platform } of PLATFORMS) {
      const url = platformInputs[platform].trim();
      if (!url) continue;
      const rssUrl = resolveRssUrl(platform, url) ?? undefined;
      links.push({ platform, url, rssUrl });
    }

    if (links.length === 0) {
      setError('Add at least one platform link.');
      return;
    }

    addPerson({
      id: nanoid(),
      name: name.trim(),
      avatarUrl: avatarUrl.trim() || undefined,
      links,
      createdAt: Date.now(),
    });

    onClose();
  }

  return (
    <Modal
      title="Add person"
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex gap-2 ml-auto">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Add person
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        {/* Name */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            placeholder="e.g. Dan Abramov"
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            autoFocus
          />
        </div>

        {/* Avatar */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Avatar URL <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://avatars.githubusercontent.com/u/..."
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Platform links */}
        <div>
          <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            Platform links <span className="text-gray-400 font-normal">(at least one)</span>
          </p>
          <div className="flex flex-col gap-3">
            {PLATFORMS.map(({ platform, label, placeholder }) => (
              <div key={platform}>
                <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">
                  {label}
                </label>
                <input
                  type="text"
                  value={platformInputs[platform]}
                  onChange={(e) =>
                    setPlatformInputs((prev) => ({
                      ...prev,
                      [platform]: e.target.value,
                    }))
                  }
                  placeholder={placeholder}
                  className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

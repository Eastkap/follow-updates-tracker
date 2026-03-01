'use client';

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { useStore } from '@/lib/store';
import { resolveRssUrl } from '@/lib/rss';
import type { Person, Platform, PlatformLink } from '@/lib/types';

const PLATFORMS: { platform: Platform; label: string; placeholder: string }[] = [
  { platform: 'github', label: 'GitHub', placeholder: 'github.com/username' },
  { platform: 'youtube', label: 'YouTube', placeholder: '@handle or youtube.com/channel/UC...' },
  { platform: 'twitter', label: 'Twitter / X', placeholder: 'twitter.com/username or @username' },
  { platform: 'rss', label: 'RSS / Blog', placeholder: 'https://example.com/feed.xml' },
];

interface EditPersonModalProps {
  person: Person;
  onClose: () => void;
}

export function EditPersonModal({ person, onClose }: EditPersonModalProps) {
  const updatePerson = useStore((s) => s.updatePerson);

  const getLinkUrl = (platform: Platform) =>
    person.links.find((l) => l.platform === platform)?.url ?? '';

  const [name, setName] = useState(person.name);
  const [avatarUrl, setAvatarUrl] = useState(person.avatarUrl ?? '');
  const [platformInputs, setPlatformInputs] = useState<Record<Platform, string>>({
    github: getLinkUrl('github'),
    youtube: getLinkUrl('youtube'),
    twitter: getLinkUrl('twitter'),
    rss: getLinkUrl('rss'),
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

    updatePerson(person.id, {
      name: name.trim(),
      avatarUrl: avatarUrl.trim() || undefined,
      links,
    });

    onClose();
  }

  return (
    <Modal
      title="Edit person"
      onClose={onClose}
      footer={
        <div className="flex items-center justify-between gap-3">
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex gap-2 ml-auto">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit}>
              Save changes
            </Button>
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value); setError(''); }}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            autoFocus
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Avatar URL <span className="text-gray-400 font-normal">(optional)</span>
          </label>
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        <div>
          <p className="mb-3 text-sm font-medium text-gray-700 dark:text-gray-300">
            Platform links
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

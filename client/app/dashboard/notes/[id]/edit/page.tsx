'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Note } from '@/types';
import { notesService } from '@/services/notesService';
import NoteForm from '@/components/notes/NoteForm';
import { PageLoader } from '@/components/ui/Loading';

export default function EditNotePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [note, setNote] = useState<Note | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await notesService.getNoteById(id);
        setNote(data);
      } catch {
        toast.error('Note not found');
        router.push('/dashboard');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  if (isLoading) return <PageLoader message="Loading note…" />;
  if (!note) return null;

  return (
    <div className="py-2">
      <NoteForm
        note={note}
        onSuccess={(updated) => {
          router.push(`/dashboard/notes/${updated._id}`);
        }}
      />
    </div>
  );
}

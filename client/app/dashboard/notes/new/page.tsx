import type { Metadata } from 'next';
import NoteForm from '@/components/notes/NoteForm';

export const metadata: Metadata = {
  title: 'New Note | AI Notes Organizer',
};

export default function NewNotePage() {
  return (
    <div className="py-2">
      <NoteForm />
    </div>
  );
}

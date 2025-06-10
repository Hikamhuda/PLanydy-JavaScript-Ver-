import { createClient } from '@/lib/supabase/server'

export default async function Page() {
  const supabase = await createClient()
  const { data: notes, error } = await supabase.from('notes').select()

  if (error) {
    return <div>Error fetching notes: {error.message}</div>
  }

  if (!notes || notes.length === 0) {
    return <div>No notes found.</div>
  }

  return <pre>{JSON.stringify(notes, null, 2)}</pre>
}
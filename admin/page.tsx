import { getSupabaseServerClient } from '@/lib/supabase';
import { AdminEditor } from '@/components/AdminEditor';

export default async function AdminPage() {
  const supabase = getSupabaseServerClient();
  const { data: companies } = await supabase
    .from('companies')
    .select('*')
    .order('score_total', { ascending: false })
    .limit(100);

  return (
    <div className="grid">
      <div className="card">
        <h1>Admin</h1>
        <p className="muted">
          This page is for manual updates to the data layer. Keep the public dashboard clean. Do your qualitative work here.
        </p>
      </div>
      <AdminEditor companies={companies || []} />
    </div>
  );
}

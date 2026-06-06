import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Trash2, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { FABRIC_CATEGORIES, PAINTING_CATEGORIES } from "@/data/site";

export const Route = createFileRoute("/admin/")({
  component: AdminArtworks,
});

function AdminArtworks() {
  const qc = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ title: "", category: "Paintings", subcategory: "Mandala", description: "", file: null as File | null });

  const { data: artworks } = useQuery({
    queryKey: ["admin", "artworks"],
    queryFn: async () => {
      const { data } = await supabase.from("artworks").select("*").order("created_at", { ascending: false });
      return data ?? [];
    },
  });

  useEffect(() => {
    setForm((f) => ({ ...f, subcategory: f.category === "Fabric Painting" ? FABRIC_CATEGORIES[0] : PAINTING_CATEGORIES[0] }));
  }, [form.category]);

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!form.file) { toast.error("Pick an image"); return; }
    setBusy(true);
    try {
      const path = `${Date.now()}-${form.file.name.replace(/[^a-z0-9.\-_]/gi, "_")}`;
      const up = await supabase.storage.from("artworks").upload(path, form.file);
      if (up.error) throw up.error;
      const { data: pub } = supabase.storage.from("artworks").getPublicUrl(path);
      const { error } = await supabase.from("artworks").insert({
        title: form.title, category: form.category, subcategory: form.subcategory,
        description: form.description, image_url: pub.publicUrl,
      });
      if (error) throw error;
      toast.success("Artwork uploaded");
      setForm({ title: "", category: "Paintings", subcategory: "Mandala", description: "", file: null });
      qc.invalidateQueries({ queryKey: ["admin", "artworks"] });
      qc.invalidateQueries({ queryKey: ["artworks"] });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally { setBusy(false); }
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this artwork?")) return;
    const { error } = await supabase.from("artworks").delete().eq("id", id);
    if (error) toast.error(error.message); else {
      toast.success("Deleted");
      qc.invalidateQueries({ queryKey: ["admin", "artworks"] });
      qc.invalidateQueries({ queryKey: ["artworks"] });
    }
  }

  const subOptions = form.category === "Fabric Painting" ? FABRIC_CATEGORIES : PAINTING_CATEGORIES;

  return (
    <div className="grid gap-8 lg:grid-cols-[400px_1fr]">
      <form onSubmit={onUpload} className="rounded-2xl bg-white p-6 shadow-soft space-y-4 h-fit">
        <h2 className="font-heading text-xl text-navy flex items-center gap-2"><Upload className="h-5 w-5" /> Upload artwork</h2>
        <Input label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} required />
        <Select label="Category" value={form.category} onChange={(v) => setForm({ ...form, category: v })}
          options={["Paintings", "Fabric Painting"]} />
        <Select label="Subcategory" value={form.subcategory} onChange={(v) => setForm({ ...form, subcategory: v })}
          options={[...subOptions]} />
        <div>
          <label className="text-sm font-semibold text-navy">Description</label>
          <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3}
            className="mt-1 w-full rounded-lg border border-input px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold/40" />
        </div>
        <div>
          <label className="text-sm font-semibold text-navy">Image</label>
          <input type="file" accept="image/*" onChange={(e) => setForm({ ...form, file: e.target.files?.[0] ?? null })}
            className="mt-1 w-full text-sm" required />
        </div>
        <button type="submit" disabled={busy} className="w-full rounded-full bg-gold px-5 py-3 text-sm font-semibold text-navy hover:bg-gold-dark disabled:opacity-60">
          {busy ? "Uploading…" : "Upload"}
        </button>
      </form>

      <div>
        <h2 className="font-heading text-xl text-navy mb-4">All artworks ({artworks?.length ?? 0})</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {(artworks ?? []).map((a) => (
            <div key={a.id} className="group relative overflow-hidden rounded-xl bg-white shadow-soft">
              <img src={a.image_url} alt={a.title} className="aspect-square w-full object-cover" loading="lazy" />
              <div className="p-3">
                <p className="font-semibold text-sm text-navy truncate">{a.title}</p>
                <p className="text-xs text-muted-foreground">{a.category} · {a.subcategory}</p>
              </div>
              <button onClick={() => onDelete(a.id)} className="absolute top-2 right-2 grid h-9 w-9 place-items-center rounded-full bg-white/90 text-pink shadow opacity-0 group-hover:opacity-100 transition">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, required }: { label: string; value: string; onChange: (v: string) => void; required?: boolean }) {
  return (
    <div>
      <label className="text-sm font-semibold text-navy">{label}{required && " *"}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} required={required} maxLength={120}
        className="mt-1 w-full rounded-lg border border-input px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold/40" />
    </div>
  );
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="text-sm font-semibold text-navy">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-input bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-gold/40">
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

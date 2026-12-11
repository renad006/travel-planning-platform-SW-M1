"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ApiError, api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { getMyPostById, updatePost, uploadPostImage, attachItineraryToPost, getMyItineraries } from "@/features/blog/api.client";

type PostImage = { id: string; url: string; filename: string };
type ItineraryOption = { id: string; title: string; countries: string[] };

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;
  
  const { user, loading: authLoading } = useAuth();

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  const [existingImages, setExistingImages] = useState<PostImage[]>([]);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  // Using the exact type with 'id' instead of '_id'
  const [itineraries, setItineraries] = useState<ItineraryOption[]>([]);
  const [selectedItineraryId, setSelectedItineraryId] = useState<string>("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.push(`/login?returnTo=/my/posts/${postId}/edit`);
      return;
    }

    async function fetchData() {
      try {
        const post = await getMyPostById(postId);
        
        const authorIdString = typeof post.authorId === 'string' 
          ? post.authorId 
          : post.authorId._id;

        if (authorIdString !== user?._id) {
          router.replace("/my/posts");
          return;
        }

        setTitle(post.title);
        setBody(post.body);
        setStatus(post.status);
        setTags(post.tags || []);
        
        if (post.images && post.images.length > 0) {
          setExistingImages(post.images);
        }

        if (post.itineraryId) {
          setSelectedItineraryId(post.itineraryId);
        }

        // Fetch itineraries and handle the raw array or paginated shape safely
        const itinData = await getMyItineraries();
        
        let itinList: ItineraryOption[] = [];
        
        if (Array.isArray(itinData)) {
          itinList = itinData as unknown as ItineraryOption[];
        } else {
          // Safely bypass Member 7's strict { data: { _id } } type definition
          const typed = itinData as unknown as { 
            items?: ItineraryOption[]; 
            data?: { _id: string; title: string; countries: string[] }[] 
          };
          
          if (typed.items) {
            itinList = typed.items;
          } else if (typed.data) {
            // Fallback map in case the API ever actually returns `data` with `_id`
            itinList = typed.data.map(d => ({ id: d._id, title: d.title, countries: d.countries }));
          }
        }
        
        setItineraries(itinList);
      } catch {
        setError("Failed to load post data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [postId, user, authLoading, router]);

  const handleAddTag = () => {
    const newTag = tagInput.trim().toLowerCase();
    if (!newTag) return;
    if (tags.length >= 5) return setError("Max 5 tags.");
    if (newTag.length > 30) return setError("Tag too long.");
    if (tags.includes(newTag)) return setError("Tag already added.");
    setTags([...tags, newTag]);
    setTagInput("");
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      if (existingImages.length + newFiles.length + files.length > 5) {
        return setError("You can only have up to 5 images total.");
      }
      setNewFiles(prev => [...prev, ...files]);
      setError(null);
    }
  };

  const handleRemoveExistingImage = async (imageId: string) => {
    if (!confirm("Delete this image?")) return;
    try {
      await api.delete(`/api/posts/${postId}/images/${imageId}`);
      setExistingImages(prev => prev.filter(img => img.id !== imageId));
    } catch {
      alert("Failed to delete image.");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !body.trim()) {
      setError("Title and body are required.");
      return;
    }

    setSaving(true);

    try {
      await updatePost(postId, { title, body, tags, status });
      
      for (const file of newFiles) {
        await uploadPostImage(postId, file);
      }

      if (selectedItineraryId) {
        await attachItineraryToPost(postId, selectedItineraryId);
      }

      router.push("/my/posts");
    } catch (err) {
      if (err instanceof ApiError) setError(err.messages.join(", "));
      else setError("Failed to update post.");
      setSaving(false);
    }
  };

  if (loading || authLoading) return <div className="p-10 text-center text-brand-steel">Loading...</div>;
  if (error && !title) return <div className="p-10 text-center text-brand-maroon">{error}</div>;

  return (
    <div className="container mx-auto p-6 max-w-3xl mt-8">
      <div className="flex items-center gap-4 mb-8">
        <Link href="/my/posts" className="text-brand-steel hover:text-brand-navy font-semibold transition-colors">
          ← Back
        </Link>
        <h1 className="text-3xl font-bold text-brand-navy">Edit Post</h1>
      </div>

      {error && <div className="bg-brand-maroon/10 text-brand-maroon p-4 rounded-md mb-6">{error}</div>}

      <form onSubmit={handleSubmit} className="bg-background border border-brand-steel/30 rounded-lg p-6 shadow-sm">
        
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Title *</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-brand-steel/40 rounded-md p-2" required />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Body *</label>
          <textarea value={body} onChange={(e) => setBody(e.target.value)} className="w-full border border-brand-steel/40 rounded-md p-2" rows={8} required />
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Tags (Max 5)</label>
          <div className="flex gap-2 mb-2">
            <input type="text" value={tagInput} onChange={(e) => setTagInput(e.target.value)} className="border border-brand-steel/40 rounded-md p-2 flex-grow" maxLength={30} onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())} />
            <button type="button" onClick={handleAddTag} className="bg-brand-tan text-brand-navy font-semibold px-6 rounded-md">Add</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="bg-brand-tan/40 text-brand-navy text-sm px-3 py-1 rounded-full flex items-center gap-2 font-semibold">
                {t}
                <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} className="text-brand-maroon font-bold text-lg">×</button>
              </span>
            ))}
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Images (Max 5 total)</label>
          
          {existingImages.length > 0 && (
            <div className="flex flex-wrap gap-4 mb-4">
              {existingImages.map((img) => (
                <div key={img.id} className="relative group rounded-md overflow-hidden border">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.url} alt="Post image" className="h-24 w-24 object-cover" />
                  <button type="button" onClick={() => handleRemoveExistingImage(img.id)} className="absolute inset-0 bg-black/60 text-white font-bold flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}

          {existingImages.length + newFiles.length < 5 && (
            <input
              type="file"
              accept="image/jpeg, image/png, image/webp"
              multiple
              onChange={handleFileChange}
              className="block w-full text-sm text-brand-steel file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-brand-navy file:text-white hover:file:opacity-90"
            />
          )}
          
          {newFiles.length > 0 && (
            <ul className="mt-3 space-y-1">
              {newFiles.map((file, i) => (
                <li key={i} className="text-sm flex justify-between bg-brand-steel/10 px-3 py-1.5 rounded-md">
                  <span className="truncate">{file.name}</span>
                  <button type="button" onClick={() => setNewFiles(prev => prev.filter((_, idx) => idx !== i))} className="text-brand-maroon font-bold hover:scale-110">Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Attach Itinerary (Optional)</label>
          <select
            value={selectedItineraryId}
            onChange={(e) => setSelectedItineraryId(e.target.value)}
            className="w-full border-2 border-brand-steel/40 rounded-md p-3"
          >
            <option value="">-- No Itinerary --</option>
            {/* Using itin.id here to fix the key warning safely */}
            {itineraries.map((itin) => (
              <option key={itin.id} value={itin.id}>
                {itin.title} ({itin.countries?.join(', ')})
              </option>
            ))}
          </select>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Status</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2"><input type="radio" checked={status === "Draft"} onChange={() => setStatus("Draft")} /> Save as Draft</label>
            <label className="flex items-center gap-2"><input type="radio" checked={status === "Published"} onChange={() => setStatus("Published")} /> Publish</label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-brand-steel/20">
          <Link href="/my/posts" className="text-brand-steel font-semibold py-2 px-4 hover:bg-brand-steel/10">Cancel</Link>
          <button type="submit" disabled={saving} className="bg-brand-navy text-background font-semibold px-6 py-2 rounded-md hover:opacity-90 disabled:opacity-50">
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ApiError } from "@/lib/api";
import { ImageUploader } from "@/components/ui/image-uploader";
import { getMyPostById, updatePost, uploadPostImage, attachItineraryToPost, getMyItineraries } from "@/features/blog/api.client";

export default function EditPostPage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"Draft" | "Published">("Draft");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  
  // Image upload
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [currentImageUrl, setCurrentImageUrl] = useState<string | undefined>(undefined);

  // Itinerary dropdown
 const [itineraries, setItineraries] = useState<{ _id: string; title: string; countries: string[] }[]>([]);
  const [selectedItineraryId, setSelectedItineraryId] = useState<string>("");
  const [isItineraryOpen, setIsItineraryOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

    useEffect(() => {
    async function fetchData() {
      try {
        const post = await getMyPostById(postId);
        setTitle(post.title);
        setBody(post.body);
        setStatus(post.status);
        setTags(post.tags || []);
        
        // --- DEBUG LOG HERE ---
        console.log("POST DATA FROM API:", post);
        console.log("IMAGES ARRAY:", post.images);
        // ----------------------

        if (post.images && post.images.length > 0) {
          // Handle both string and object formats just in case
          const firstImage = post.images[0];
          const url = typeof firstImage === 'string' ? firstImage : firstImage.url;
          setCurrentImageUrl(url);
        }

        const postWithItinerary = post as typeof post & { itineraryId?: string };
        if (postWithItinerary.itineraryId) {
          setSelectedItineraryId(postWithItinerary.itineraryId);
        }

        const itinData = await getMyItineraries();
        setItineraries(itinData.data || []);
      } catch {
        setError("Failed to load post data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [postId]);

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
      
      if (selectedFile) {
        await uploadPostImage(postId, selectedFile);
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

  if (loading) return <div className="p-10 text-center text-brand-steel">Loading post...</div>;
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
        
        {/* Title */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all"
            required
          />
        </div>

        {/* Body */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Body *</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full border border-brand-steel/40 rounded-md p-2 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all"
            rows={8}
            required
          />
        </div>

        {/* Tags */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Tags (Max 5)</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              className="border border-brand-steel/40 rounded-md p-2 flex-grow focus:ring-2 focus:ring-brand-navy outline-none transition-all"
              maxLength={30}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
            />
            <button 
              type="button" 
              onClick={handleAddTag} 
              className="bg-brand-tan text-brand-navy font-semibold px-6 rounded-md transition-all duration-200 hover:opacity-80 hover:scale-105"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {tags.map((t) => (
              <span key={t} className="bg-brand-tan/40 text-brand-navy text-sm px-3 py-1 rounded-full flex items-center gap-2 font-semibold">
                {t}
                <button 
                  type="button" 
                  onClick={() => setTags(tags.filter((x) => x !== t))} 
                  className="text-brand-maroon font-bold text-lg transition-transform hover:scale-125"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

               {/* Image Upload */}
        <div className="mb-6 flex flex-col items-center">
          <label className="block w-full text-left text-sm font-semibold text-brand-navy mb-2">Cover Image (Optional)</label>
          <div className="w-full max-w-sm">
          <ImageUploader
  onFileSelected={setSelectedFile}
  currentUrl={currentImageUrl}
  maxSizeMB={5}
  label="Choose image"
/>
          </div>
        </div>

        {/* Attach Itinerary */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Attach Itinerary (Optional)</label>
          <div className="relative group transition-all duration-200 hover:scale-[1.01] hover:-translate-y-1">
            <select
              value={selectedItineraryId}
              onChange={(e) => {
                setSelectedItineraryId(e.target.value);
                setIsItineraryOpen(false);
              }}
              onMouseDown={() => setIsItineraryOpen(!isItineraryOpen)}
              onBlur={() => setIsItineraryOpen(false)}
              className="w-full appearance-none border-2 border-brand-steel/40 rounded-md p-3 pr-10 focus:ring-2 focus:ring-brand-navy focus:border-transparent outline-none transition-all text-brand-coffee bg-background cursor-pointer group-hover:border-brand-coffee group-hover:shadow-md"
            >
              <option value="">-- No Itinerary --</option>
              {itineraries.map((itin) => (
                <option key={itin._id} value={itin._id}>
                  {itin.title} ({itin.countries?.join(', ')})
                </option>
              ))}
            </select>
            
            <svg 
              className={`pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 fill-brand-navy transition-transform duration-300 ${
                isItineraryOpen ? "rotate-90" : "rotate-0"
              }`} 
              viewBox="0 0 24 24"
            >
              <path d="M9 18l6-6-6-6v12z" /> 
            </svg>
          </div>
        </div>

        {/* Status */}
        <div className="mb-6">
          <label className="block text-sm font-semibold text-brand-navy mb-2">Status</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-brand-coffee">
              <input 
                type="radio" 
                checked={status === "Draft"} 
                onChange={() => setStatus("Draft")} 
                className="accent-brand-navy" 
              />
              <span>Save as Draft</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-brand-coffee">
              <input 
                type="radio" 
                checked={status === "Published"} 
                onChange={() => setStatus("Published")} 
                className="accent-brand-navy" 
              />
              <span>Publish</span>
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4 border-t border-brand-steel/20">
          <Link 
            href="/my/posts" 
            className="text-brand-steel font-semibold py-2 px-4 rounded-md transition-colors hover:bg-brand-steel/10 hover:text-brand-navy"
          >
            Cancel
          </Link>
          <button 
            type="submit" 
            disabled={saving} 
            className="bg-brand-navy text-background font-semibold px-6 py-2 rounded-md transition-all duration-200 hover:opacity-90 hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
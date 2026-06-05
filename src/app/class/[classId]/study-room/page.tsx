"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { 
  Loader2, AlertCircle, Download
} from "lucide-react";

interface Profile {
  full_name: string;
  role: "student" | "teacher";
}

interface ResourceItem {
  id: string;
  title: string;
  file_path: string;
  created_at: string;
}

export default function StudyRoom({ params: paramsPromise }: { params: Promise<{ classId: string }> }) {
  const params = use(paramsPromise);
  const classId = params.classId;
  const router = useRouter();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [classTitle, setClassTitle] = useState("");
  const [classSubject, setClassSubject] = useState("");

  // Resources list
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [selectedResource, setSelectedResource] = useState<ResourceItem | null>(null);
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [signedUrlLoading, setSignedUrlLoading] = useState(false);

  // Upload state (Teacher)
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  // Notes state (Student)
  const [notes, setNotes] = useState("");
  const [saveStatus, setSaveStatus] = useState("All changes saved");
  const getErrorMessage = (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback;

  // Fetch course resources listing
  async function fetchResources() {
    const { data, error } = await supabase
      .from("resources")
      .select("id, title, file_path, created_at")
      .eq("class_id", classId)
      .order("created_at", { ascending: false });

    if (error) console.error("Failed to load resources:", error);
    if (data) {
      setResources(data as ResourceItem[]);
    }
  }

  // Load Room Data
  useEffect(() => {
    async function init() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        // 1. Fetch User Profile
        const { data: userProfile } = await supabase
          .from("profiles")
          .select("full_name, role")
          .eq("id", user.id)
          .single();

        if (!userProfile) return;

        setProfile({
          full_name: userProfile.full_name,
          role: userProfile.role as "student" | "teacher",
        });

        // 2. Fetch Class Details
        const { data: classObj } = await supabase
          .from("classes")
          .select("title, subject")
          .eq("id", classId)
          .single();

        if (!classObj) return;

        setClassTitle(classObj.title);
        setClassSubject(classObj.subject);

        // 3. Fetch Class Resources
        await fetchResources();

        // 4. Fetch Student Note if student
        if (userProfile.role === "student") {
          const { data: noteRow } = await supabase
            .from("notes")
            .select("content")
            .eq("class_id", classId)
            .eq("student_id", user.id)
            .single();

          if (noteRow) {
            setNotes(noteRow.content);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    init();
  }, [supabase, classId]);

  // Generate 15-minute secure signed URL for PDF viewing
  const handleSelectResource = async (res: ResourceItem) => {
    setSelectedResource(res);
    setSignedUrl(null);
    setSignedUrlLoading(true);

    try {
      const response = await fetch(`/api/resources/sign-url?classId=${classId}&resourceId=${res.id}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch resource signed url.");
      }

      setSignedUrl(data.signedUrl);
    } catch (err: unknown) {
      alert(getErrorMessage(err, "Failed to load secure resource preview."));
      setSelectedResource(null);
    } finally {
      setSignedUrlLoading(false);
    }
  };

  // Client-Side PDF Upload directly to Supabase Private Bucket (Teacher)
  const handleFileUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile || !uploadTitle.trim() || uploadLoading) return;

    setUploadLoading(true);
    setUploadError("");

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Upload file object directly to Supabase Private Bucket 'resources'
      const resourceId = crypto.randomUUID();
      const filePath = `classes/${classId}/${resourceId}.pdf`;

      const { error: storageError } = await supabase.storage
        .from("resources")
        .upload(filePath, uploadFile, {
          cacheControl: "3600",
          upsert: false,
        });

      if (storageError) throw storageError;

      // 2. Insert SQL database resource record
      const { data: dbData, error: dbError } = await supabase
        .from("resources")
        .insert({
          class_id: classId,
          title: uploadTitle.trim(),
          file_path: filePath,
          uploaded_by: user.id,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Reset state and append resource
      setUploadTitle("");
      setUploadFile(null);
      setResources((prev) => [dbData as ResourceItem, ...prev]);
    } catch (err: unknown) {
      setUploadError(getErrorMessage(err, "Failed to upload resources."));
    } finally {
      setUploadLoading(false);
    }
  };

  // Debounced Autosaving Student Notes (Student)
  const [debouncedNotesTimer, setDebouncedNotesTimer] = useState<NodeJS.Timeout | null>(null);

  const handleNotesChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    setNotes(val);
    setSaveStatus("Saving changes...");

    if (debouncedNotesTimer) {
      clearTimeout(debouncedNotesTimer);
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ classId, content: val }),
        });

        if (!res.ok) {
          throw new Error("Notes save failed.");
        }

        setSaveStatus("All changes saved");
      } catch {
        setSaveStatus("Error saving notes. Retrying...");
      } finally {
      }
    }, 1000); // 1000ms debounce interval

    setDebouncedNotesTimer(timer);
  };

  return (
    <div className="min-h-screen bg-[#f0ebe3] text-[#1a1a1a]">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Space+Mono:ital,wght@0,400;0,700;1,400;1,700&display=swap');
        
        .font-press-start {
          font-family: 'Press Start 2P', monospace;
        }

        .font-space-mono {
          font-family: 'Space Mono', monospace;
        }

        .text-headline-sm {
          font-size: 14px;
          line-height: 1.4;
        }

        .text-nav-link {
          font-size: 13px;
          line-height: 1;
        }

        .text-label-caps {
          font-size: 11px;
          line-height: 1.2;
          letter-spacing: 0.1em;
          font-weight: 700;
        }

        .btn-retro {
          border: 1.5px solid #1a1a1a;
          box-shadow: 4px 4px 0px 0px #1a1a1a;
          transition: transform 0.1s, box-shadow 0.1s;
        }

        .btn-retro:active {
          transform: translate(2px, 2px);
          box-shadow: 2px 2px 0px 0px #1a1a1a;
        }

        .btn-retro:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>

      {/* TOP SHELL BAR */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#f0ebe3] border-b-[1.5px] border-[#1a1a1a]">
        <div className="flex justify-between items-center px-4 md:px-8 py-3">
          {/* Left: Back + Class Info */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(profile?.role === "student" ? "/student/classroom" : "/teacher/classes")}
              className="font-space-mono text-[16px] hover:opacity-70 transition-opacity"
            >
              ←
            </button>
            <div className="flex flex-col gap-0.5">
              <span className="font-space-mono text-label-caps text-[9px] opacity-40 uppercase">
                {classSubject}
              </span>
              <span className="font-space-mono text-nav-link text-[13px] font-bold">
                {classTitle}
              </span>
            </div>
          </div>

          {/* Right: Status */}
          <div className="flex items-center gap-4">
            <div className="font-space-mono text-label-caps text-[11px] opacity-60">
              <span className="text-[#d4614a] mr-1">●</span>
              LIVE
            </div>
          </div>
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="pt-[60px] pb-[100px] px-2 md:px-4">
        {loading ? (
          <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#d4614a]" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[calc(100vh-160px)]">
            {/* LEFT PANEL: Resources / Upload */}
            <div className="md:col-span-1 bg-white border-[1.5px] border-[#1a1a1a] flex flex-col overflow-hidden">
              <div className="border-b-[1.5px] border-[#1a1a1a] p-3 bg-white">
                <h3 className="font-space-mono text-label-caps text-[11px] uppercase">
                  📚 Resources
                </h3>
              </div>

              <div className="flex-1 overflow-y-auto p-3 space-y-2">
                {resources.length === 0 ? (
                  <div className="text-center text-[10px] opacity-40 py-4">
                    No resources yet
                  </div>
                ) : (
                  resources.map((res) => (
                    <button
                      key={res.id}
                      onClick={() => handleSelectResource(res)}
                      className={`w-full text-left border-[1.5px] p-2 transition-colors font-space-mono text-[10px] ${
                        selectedResource?.id === res.id
                          ? "border-[#d4614a] bg-[#f0ebe3]"
                          : "border-[#1a1a1a] bg-white hover:bg-[#f0ebe3]"
                      }`}
                    >
                      <div className="font-bold truncate">
                        {res.title}
                      </div>
                    </button>
                  ))
                )}
              </div>

              {profile?.role === "teacher" && (
                <div className="border-t-[1.5px] border-[#1a1a1a] p-3 space-y-2 bg-white">
                  {uploadError && (
                    <div className="text-[#d4614a] border-[1.5px] border-[#d4614a] p-2 font-space-mono text-[9px]">
                      ✗ {uploadError}
                    </div>
                  )}
                  <form onSubmit={handleFileUpload} className="space-y-2">
                    <input
                      type="text"
                      placeholder="Title"
                      value={uploadTitle}
                      onChange={(e) => setUploadTitle(e.target.value)}
                      className="w-full px-2 py-1 border-[1.5px] border-[#1a1a1a] font-space-mono text-[10px] bg-white"
                    />
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                      className="w-full font-space-mono text-[9px]"
                    />
                    <button
                      type="submit"
                      disabled={uploadLoading || !uploadFile}
                      className="w-full btn-retro bg-[#d4614a] text-white border-[1.5px] border-[#1a1a1a] px-2 py-2 font-space-mono text-[10px] font-bold uppercase"
                    >
                      {uploadLoading ? "..." : "Upload"}
                    </button>
                  </form>
                </div>
              )}
            </div>

            {/* CENTER PANEL: Main Content Viewer */}
            <div className="md:col-span-2 bg-white border-[1.5px] border-[#1a1a1a] flex flex-col overflow-hidden">
              <div className="border-b-[1.5px] border-[#1a1a1a] p-3 bg-[#f0ebe3]">
                <div className="font-space-mono text-label-caps text-[11px] uppercase opacity-60">
                  📖 Content
                </div>
              </div>

              <div className="flex-1 bg-[#f0ebe3] flex items-center justify-center p-4 overflow-auto">
                {!selectedResource ? (
                  <div className="text-center">
                    <div className="font-press-start text-[20px] mb-4 opacity-30">
                      [PDF]
                    </div>
                    <div className="font-space-mono text-[12px] opacity-40">
                      Select a resource
                    </div>
                  </div>
                ) : signedUrlLoading ? (
                  <div className="text-center">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2 text-[#d4614a]" />
                    <div className="font-space-mono text-[12px]">Loading...</div>
                  </div>
                ) : signedUrl ? (
                  <object
                    data={signedUrl}
                    type="application/pdf"
                    className="w-full h-full border border-[#1a1a1a]"
                  >
                    <div className="p-4 text-center">
                      <div className="font-space-mono text-[11px] mb-2">
                        Preview not supported
                      </div>
                      <a
                        href={signedUrl}
                        download
                        className="inline-flex items-center gap-1 btn-retro bg-[#d4614a] text-white px-3 py-2 border-[1.5px] border-[#1a1a1a] font-space-mono text-[10px]"
                      >
                        <Download className="w-3 h-3" />
                        Download
                      </a>
                    </div>
                  </object>
                ) : (
                  <div className="text-center">
                    <AlertCircle className="w-6 h-6 mx-auto mb-2 text-[#d4614a]" />
                    <div className="font-space-mono text-[12px]">
                      Failed to load
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT PANEL: Notes + AI Tutor */}
            <div className="md:col-span-1 flex flex-col gap-[2px] overflow-hidden">
              {/* Notes Section */}
              {profile?.role === "student" && (
                <div className="flex-1 bg-white border-[1.5px] border-[#1a1a1a] flex flex-col overflow-hidden">
                  <div className="border-b-[1.5px] border-[#1a1a1a] p-3 bg-[#f0ebe3]">
                    <h3 className="font-space-mono text-label-caps text-[11px] uppercase">
                      📝 Notes
                    </h3>
                  </div>

                  <textarea
                    placeholder="Study notes..."
                    value={notes}
                    onChange={handleNotesChange}
                    className="flex-1 p-3 bg-white border-none focus:outline-none font-space-mono text-[11px] resize-none"
                  />

                  <div className="border-t-[1.5px] border-[#1a1a1a] p-2 bg-[#f0ebe3]">
                    <div
                      className={`font-space-mono text-[9px] text-right ${
                        saveStatus.includes("Error")
                          ? "text-[#d4614a]"
                          : "opacity-40"
                      }`}
                    >
                      {saveStatus}
                    </div>
                  </div>
                </div>
              )}

              {/* AI Tutor Placeholder */}
              <div className="flex-1 bg-[#7ba3c4] text-white border-[1.5px] border-[#1a1a1a] flex flex-col p-3">
                <div className="font-press-start text-[12px] mb-2">AI</div>
                <div className="font-space-mono text-[10px] leading-relaxed flex-1">
                  <p className="mb-2">Doubt Assistant</p>
                  <p className="text-[9px] opacity-90">
                    Phase-2: RAG-LLM powered.
                  </p>
                </div>
                <button
                  disabled
                  className="w-full btn-retro bg-white text-[#7ba3c4] border-[1.5px] border-white px-2 py-2 mt-2 font-space-mono text-[9px] font-bold uppercase opacity-60"
                >
                  Soon
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* BOTTOM UTILITY STRIP */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#f0ebe3] border-t-[1.5px] border-[#1a1a1a]">
        <div className="flex justify-between items-center px-4 md:px-8 py-3 gap-4 flex-wrap">
          <div className="flex gap-2">
            <button className="btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] bg-white">
              ✓ Attend
            </button>
            <button className="btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] bg-white">
              📂 Files
            </button>
          </div>

          <div className="font-space-mono text-label-caps text-[11px] opacity-60 hidden md:block">
            Focus Mode
          </div>

          <div className="flex gap-2">
            <button className="btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 font-space-mono text-[10px] bg-white">
              🤖 Help
            </button>
            <button
              onClick={() => router.back()}
              className="btn-retro border-[1.5px] border-[#1a1a1a] px-3 py-2 bg-[#d4614a] text-white font-space-mono text-[10px] font-bold"
            >
              Exit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

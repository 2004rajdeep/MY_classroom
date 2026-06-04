import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import TeacherClassesClient from "./TeacherClassesClient";

export const dynamic = "force-dynamic";

interface ClassItem {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  created_at: string;
  isLive?: boolean;
  sessionId?: string | null;
}

interface ClassRow {
  id: string;
  title: string;
  subject: string;
  description: string | null;
  created_at: string;
}

export default async function TeacherClasses() {
  const supabase = await createClient();

  // 1. Resolve user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/login");
  }

  // 2. Validate role is teacher
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/auth/login");
  }

  if (profile.role !== "teacher") {
    redirect("/student/classes?error=role-mismatch");
  }

  // 3. Fetch classes
  const { data: classRows } = await supabase
    .from("classes")
    .select("*")
    .eq("teacher_id", user.id)
    .order("created_at", { ascending: false });

  // 4. Fetch live session states for classes
  const classRowsList = (classRows || []) as ClassRow[];
  const classItems: ClassItem[] = await Promise.all(
    classRowsList.map(async (c) => {
      const { data: liveSessions } = await supabase
        .from("sessions")
        .select("id")
        .eq("class_id", c.id)
        .eq("status", "live")
        .order("started_at", { ascending: false })
        .limit(1);

      const isLive = !!(liveSessions && liveSessions.length > 0);
      const sessionId = isLive ? liveSessions[0].id : null;

      return {
        id: c.id,
        title: c.title,
        subject: c.subject,
        description: c.description,
        created_at: c.created_at,
        isLive,
        sessionId,
      };
    })
  );

  return (
    <TeacherClassesClient
      initialClasses={classItems}
      teacherName={profile.full_name}
      teacherId={user.id}
    />
  );
}

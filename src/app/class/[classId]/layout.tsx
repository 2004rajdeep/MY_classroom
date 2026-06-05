import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export const dynamic = "force-dynamic";

export default async function ClassLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ classId: string }>;
}) {
  const resolvedParams = await params;
  const classId = resolvedParams.classId;

  const supabase = await createClient();

  // 1. Resolve user
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect("/auth/login");
  }

  // 2. Resolve profile role
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) {
    redirect("/auth/login");
  }

  // 3. Verify classroom authorization
  if (profile.role === "student") {
    // Verify enrollment
    const { data: enrollment } = await supabase
      .from("enrollments")
      .select("id")
      .eq("class_id", classId)
      .eq("student_id", user.id)
      .single();

    if (!enrollment) {
      redirect("/student/classroom?error=access-denied");
    }
  } else if (profile.role === "teacher") {
    // Verify ownership
    const { data: course } = await supabase
      .from("classes")
      .select("id")
      .eq("id", classId)
      .eq("teacher_id", user.id)
      .single();

    if (!course) {
      redirect("/teacher/classes?error=access-denied");
    }
  } else {
    redirect("/auth/login");
  }

  return <>{children}</>;
}

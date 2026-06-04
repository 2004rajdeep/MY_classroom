import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get("classId");
    const resourceId = searchParams.get("resourceId");

    if (!classId || !resourceId) {
      return NextResponse.json({ error: "Missing classId or resourceId parameters." }, { status: 400 });
    }

    // 1. Resolve and verify user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    // 2. Load profile and verify class membership
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile) {
      return NextResponse.json({ error: "Profile records not found." }, { status: 403 });
    }

    let isAuthorized = false;

    if (profile.role === "student") {
      const { data: enroll } = await supabase
        .from("enrollments")
        .select("id")
        .eq("class_id", classId)
        .eq("student_id", user.id)
        .single();
      if (enroll) isAuthorized = true;
    } else {
      const { data: course } = await supabase
        .from("classes")
        .select("id")
        .eq("id", classId)
        .eq("teacher_id", user.id)
        .single();
      if (course) isAuthorized = true;
    }

    if (!isAuthorized) {
      return NextResponse.json({ error: "Access denied: You do not have permission to view resources for this class." }, { status: 403 });
    }

    // 3. Fetch resource record
    const { data: resource, error: dbError } = await supabase
      .from("resources")
      .select("file_path")
      .eq("id", resourceId)
      .eq("class_id", classId)
      .single();

    if (dbError || !resource) {
      return NextResponse.json({ error: "Resource file records not found in classroom." }, { status: 404 });
    }

    // 4. Generate signed URL from private Storage bucket
    const { data: signedData, error: storageError } = await supabase.storage
      .from("resources")
      .createSignedUrl(resource.file_path, 900); // 15 minutes (900 seconds)

    if (storageError || !signedData?.signedUrl) {
      return NextResponse.json({ error: storageError?.message || "Failed to generate file token." }, { status: 500 });
    }

    return NextResponse.json({ signedUrl: signedData.signedUrl });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Server error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

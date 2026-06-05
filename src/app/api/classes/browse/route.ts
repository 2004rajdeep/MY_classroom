import { createClient } from "@/utils/supabase/server";
import { NextRequest, NextResponse } from "next/server";

/**
 * Browse available classes (not yet enrolled)
 * Supports pagination
 * 
 * Note: We use raw SQL to bypass RLS policy recursion issue
 */
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    // Get current user
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get query parameters
    const page = parseInt(request.nextUrl.searchParams.get("page") || "0");
    const pageSize = 6;
    const offset = page * pageSize;

    // Use raw SQL to avoid RLS policy recursion
    // Get all classes with teacher info
    const { data: allClasses, error: classError } = await supabase.rpc("get_all_classes", {
      p_limit: pageSize,
      p_offset: offset,
    });

    // If RPC doesn't exist, fallback to direct query with no joins
    if (classError && classError.message.includes("get_all_classes")) {
      console.warn("RPC not found, using simple query");
      
      // Get all classes (without triggering RLS on profiles)
      const { data: basicClasses, error: basicError } = await supabase
        .from("classes")
        .select("id, title, subject, description, teacher_id, created_at")
        .order("created_at", { ascending: false })
        .range(offset, offset + pageSize - 1);

      if (basicError) {
        console.error("Error fetching basic classes:", basicError);
        return NextResponse.json(
          { error: "Failed to fetch classes" },
          { status: 500 }
        );
      }

      // Fetch teacher names separately to avoid RLS issues
      const teacherIds = [...new Set((basicClasses || []).map(c => c.teacher_id))];
      const { data: teachers } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", teacherIds);

      const teacherMap = new Map(teachers?.map(t => [t.id, t.full_name]) || []);

      const classesWithTeachers = (basicClasses || []).map(cls => ({
        ...cls,
        profiles: [{ full_name: teacherMap.get(cls.teacher_id) || "Unknown Teacher" }],
      }));

      // 2. Get student's enrollments
      const { data: enrollments } = await supabase
        .from("enrollments")
        .select("class_id")
        .eq("student_id", user.id);

      const enrolledClassIds = new Set((enrollments || []).map(e => e.class_id));

      // 3. Filter out enrolled classes
      const availableClasses = classesWithTeachers.filter(
        cls => !enrolledClassIds.has(cls.id)
      );

      // 4. Get total count for pagination
      const { count: totalCount } = await supabase
        .from("classes")
        .select("id", { count: "exact", head: true });

      return NextResponse.json({
        success: true,
        classes: availableClasses,
        pagination: {
          page,
          pageSize,
          total: totalCount || 0,
          hasMore: (offset + pageSize) < (totalCount || 0),
        },
      });
    }

    if (classError) {
      console.error("Error fetching classes:", classError);
      return NextResponse.json(
        { error: "Failed to fetch classes" },
        { status: 500 }
      );
    }

    // 2. Get student's enrollments
    const { data: enrollments } = await supabase
      .from("enrollments")
      .select("class_id")
      .eq("student_id", user.id);

    const enrolledClassIds = new Set((enrollments || []).map(e => e.class_id));

    // 3. Filter out enrolled classes
    const availableClasses = (allClasses || []).filter(
      (cls: any) => !enrolledClassIds.has(cls.id)
    );

    // 4. Get total count for pagination
    const { count: totalCount } = await supabase
      .from("classes")
      .select("id", { count: "exact", head: true });

    return NextResponse.json({
      success: true,
      classes: availableClasses,
      pagination: {
        page,
        pageSize,
        total: totalCount || 0,
        hasMore: (offset + pageSize) < (totalCount || 0),
      },
    });
  } catch (error) {
    console.error("Browse classes error:", error);
    return NextResponse.json(
      { error: "Failed to browse classes" },
      { status: 500 }
    );
  }
}

#!/usr/bin/env node

/**
 * Development-Only Seed Script for Calm LearnRoom
 * 
 * Creates test users, profiles, classes, and enrollments
 * 
 * USAGE: node scripts/seed.js
 * 
 * REQUIRED ENVIRONMENT VARIABLES:
 * - SUPABASE_URL
 * - SUPABASE_SERVICE_ROLE_KEY
 */

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { createClient } = require('@supabase/supabase-js');

// Configuration
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ ERROR: Missing required environment variables');
  console.error('Required:');
  console.error('  - SUPABASE_URL');
  console.error('  - SUPABASE_SERVICE_ROLE_KEY');
  console.error('\nSet these in your .env.local file or pass as environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Test account data
const SEED_DATA = {
  teacher: {
    email: 'teacher@calmlearn.com',
    password: 'password123',
    fullName: 'Ms. Sarah Chen',
    role: 'teacher',
  },
  student: {
    email: 'student@calmlearn.com',
    password: 'password123',
    fullName: 'Alex Johnson',
    role: 'student',
  },
  class: {
    title: 'Intro to Mathematics',
    subject: 'Mathematics',
    description: 'A beginner-friendly introduction to mathematical concepts and problem-solving.',
  },
};

async function seed() {
  console.log('🌱 Starting Calm LearnRoom seed process...\n');

  try {
    // 1. Create teacher user
    console.log('📝 Creating teacher user...');
    const { data: teacherAuthData, error: teacherAuthError } = await supabase.auth.admin.createUser({
      email: SEED_DATA.teacher.email,
      password: SEED_DATA.teacher.password,
      email_confirm: true,
    });

    if (teacherAuthError) {
      if (teacherAuthError.message?.includes('already exists')) {
        console.log(`⚠️  Teacher user already exists (${SEED_DATA.teacher.email})`);
      } else {
        throw teacherAuthError;
      }
    } else {
      console.log(`✅ Teacher user created: ${teacherAuthData?.user?.id}`);
    }

    const teacherId = teacherAuthData?.user?.id;
    if (!teacherId) {
      // Fetch existing teacher
      const { data: existingTeachers } = await supabase.auth.admin.listUsers();
      const teacher = existingTeachers?.users?.find(u => u.email === SEED_DATA.teacher.email);
      if (!teacher) throw new Error('Could not find or create teacher user');
    }

    const finalTeacherId = teacherId || 
      (await supabase.auth.admin.listUsers()).data.users?.find(u => u.email === SEED_DATA.teacher.email)?.id;

    // 2. Create student user
    console.log('📝 Creating student user...');
    const { data: studentAuthData, error: studentAuthError } = await supabase.auth.admin.createUser({
      email: SEED_DATA.student.email,
      password: SEED_DATA.student.password,
      email_confirm: true,
    });

    if (studentAuthError) {
      if (studentAuthError.message?.includes('already exists')) {
        console.log(`⚠️  Student user already exists (${SEED_DATA.student.email})`);
      } else {
        throw studentAuthError;
      }
    } else {
      console.log(`✅ Student user created: ${studentAuthData?.user?.id}`);
    }

    const studentId = studentAuthData?.user?.id;
    if (!studentId) {
      const { data: existingStudents } = await supabase.auth.admin.listUsers();
      const student = existingStudents?.users?.find(u => u.email === SEED_DATA.student.email);
      if (!student) throw new Error('Could not find or create student user');
    }

    const finalStudentId = studentId || 
      (await supabase.auth.admin.listUsers()).data.users?.find(u => u.email === SEED_DATA.student.email)?.id;

    console.log(`\n📚 Creating profiles...\n`);

    // 3. Create teacher profile
    console.log('📝 Creating teacher profile...');
    const { error: teacherProfileError } = await supabase
      .from('profiles')
      .upsert({
        id: finalTeacherId,
        full_name: SEED_DATA.teacher.fullName,
        role: SEED_DATA.teacher.role,
      }, { onConflict: 'id' });

    if (teacherProfileError) {
      console.error('❌ Failed to create teacher profile:', teacherProfileError);
      throw teacherProfileError;
    }
    console.log(`✅ Teacher profile created`);

    // 4. Create student profile
    console.log('📝 Creating student profile...');
    const { error: studentProfileError } = await supabase
      .from('profiles')
      .upsert({
        id: finalStudentId,
        full_name: SEED_DATA.student.fullName,
        role: SEED_DATA.student.role,
      }, { onConflict: 'id' });

    if (studentProfileError) {
      console.error('❌ Failed to create student profile:', studentProfileError);
      throw studentProfileError;
    }
    console.log(`✅ Student profile created`);

    console.log(`\n🏫 Creating class and enrollment...\n`);

    // 5. Create class
    console.log('📝 Creating class...');
    const { data: classData, error: classError } = await supabase
      .from('classes')
      .insert({
        title: SEED_DATA.class.title,
        subject: SEED_DATA.class.subject,
        description: SEED_DATA.class.description,
        teacher_id: finalTeacherId,
      })
      .select()
      .single();

    if (classError) {
      console.error('❌ Failed to create class:', classError);
      throw classError;
    }
    console.log(`✅ Class created: ${classData.id}`);

    // 6. Create enrollment
    console.log('📝 Creating enrollment...');
    const { error: enrollmentError } = await supabase
      .from('enrollments')
      .insert({
        class_id: classData.id,
        student_id: finalStudentId,
      });

    if (enrollmentError) {
      if (enrollmentError.message?.includes('unique constraint')) {
        console.log('⚠️  Enrollment already exists');
      } else {
        console.error('❌ Failed to create enrollment:', enrollmentError);
        throw enrollmentError;
      }
    } else {
      console.log(`✅ Student enrolled in class`);
    }

    console.log(`\n${'='.repeat(60)}`);
    console.log('✅ SEED COMPLETE!');
    console.log(`${'='.repeat(60)}\n`);

    console.log('📋 Test Account Details:');
    console.log(`\nTeacher Account:`);
    console.log(`  Email:    ${SEED_DATA.teacher.email}`);
    console.log(`  Password: ${SEED_DATA.teacher.password}`);
    console.log(`  Role:     ${SEED_DATA.teacher.role}`);
    console.log(`  User ID:  ${finalTeacherId}`);

    console.log(`\nStudent Account:`);
    console.log(`  Email:    ${SEED_DATA.student.email}`);
    console.log(`  Password: ${SEED_DATA.student.password}`);
    console.log(`  Role:     ${SEED_DATA.student.role}`);
    console.log(`  User ID:  ${finalStudentId}`);

    console.log(`\nClass Details:`);
    console.log(`  Title:       ${SEED_DATA.class.title}`);
    console.log(`  Subject:     ${SEED_DATA.class.subject}`);
    console.log(`  Class ID:    ${classData.id}`);
    console.log(`  Teacher ID:  ${finalTeacherId}`);

    console.log(`\n📝 Next Steps:`);
    console.log(`  1. Deploy RLS policies using: npx supabase db push`);
    console.log(`  2. Start dev server: npm run dev`);
    console.log(`  3. Log in to http://localhost:3000/auth/login`);
    console.log(`  4. Use teacher or student credentials above`);
    console.log(`  5. Test the application flow\n`);

  } catch (error) {
    console.error('\n❌ SEED FAILED:', error.message);
    console.error(error);
    process.exit(1);
  }
}

// Run seed
seed();

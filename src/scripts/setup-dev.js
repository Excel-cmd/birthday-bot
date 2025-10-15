const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function setupDeveloper() {
  // You'll need to manually create a user first in Supabase Auth
  // Then update this with the actual user ID
  console.log('Please create a user manually in Supabase Auth first, then update the script with the user ID');
}

setupDeveloper();
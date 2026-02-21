const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
async function test() {
  const { data, error } = await supabase.from('listings').select('*, crop:crops(*)').limit(1);
  console.log(JSON.stringify(data, null, 2));
  const { data: data2 } = await supabase.from('listings').select('*, crops(crop_name)').limit(1);
  console.log(JSON.stringify(data2, null, 2));
}
test();

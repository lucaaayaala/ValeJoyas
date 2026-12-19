const SUPABASE_URL = "https://xkkxtkhwwvebcgjdlcce.supabase.co";
const SUPABASE_KEY = "sb_publishable_rDnIOuaOgLXaTvqaEWTUDQ_IVlASH5B";

// Formato Argentina: 549 + código de área sin 0 + número sin 15
const TELEFONO_WHATSAPP = "5491166378342";

const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://xsunygjuntuykrnfglah.supabase.co";
const supabaseAnonKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhzdW55Z2p1bnR1eWtybmZnbGFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDYyOTQyNDAsImV4cCI6MjA2MTg3MDI0MH0.P7bIbJPkiOohU8lgAYhY-BlGJkmqURCOIQInvDZhZPU";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

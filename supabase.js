// Conexão com o banco de orçamentos (projeto uzififnhdzfobynsbcgk).
// Use somente a chave publicável aqui.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

export const SUPABASE_URL = 'https://uzififnhdzfobynsbcgk.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_jtehBcXBxRt74KU9zW44Pw_hUi_-H2i';
// ID da empresa THM na tabela empresas
export const EMPRESA_ID = '5ce08d48-7e7d-4d90-96d2-7b992774bd72';
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

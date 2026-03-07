import { supabase } from './supabase';

type Severity = 'info' | 'warning' | 'error';
type Category = 'booking' | 'vehicle' | 'payment' | 'user' | 'system';
type LogStatus = 'success' | 'failed' | 'pending';

interface LogParams {
  activity: string;
  severity?: Severity;
  category: Category;
  status?: LogStatus;
  userId?: string;
}

export async function logActivity({ activity, severity = 'info', category, status = 'success', userId }: LogParams) {
  const resolvedUserId = userId ?? (await supabase.auth.getUser()).data.user?.id ?? null;

  const { error } = await supabase.from('activity_log').insert({
    activity,
    severity,
    category,
    status,
    user_id: resolvedUserId,
    timestamp: new Date().toISOString(),
  });

  if (error) {
    console.error('logActivity error:', error.message);
  }
}

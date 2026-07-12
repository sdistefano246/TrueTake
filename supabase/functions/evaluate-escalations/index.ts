// Deploy as a protected scheduled Supabase Edge Function.
// This skeleton intentionally omits provider secrets and production email invitation logic.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
Deno.serve(async () => {
  const supabase=createClient(Deno.env.get('SUPABASE_URL')!,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  const now=new Date().toISOString();
  const {data:rows,error}=await supabase.from('dose_instances').select(`id,owner_id,scheduled_for_utc,current_status,escalation_sent_at,schedules!inner(caregiver_escalation_minutes)`).in('current_status',['due','unconfirmed']).is('escalation_sent_at',null);
  if(error) return new Response(JSON.stringify({error:error.message}),{status:500});
  let sent=0;
  for(const row of rows??[]){const mins=(row as any).schedules?.caregiver_escalation_minutes;if(!mins)continue;const eligible=Date.now()>=new Date(row.scheduled_for_utc).getTime()+mins*60000;if(!eligible)continue;
    const {data:locked}=await supabase.from('dose_instances').update({escalation_sent_at:now,current_status:'unconfirmed'}).eq('id',row.id).is('escalation_sent_at',null).select('id').maybeSingle(); if(!locked)continue;
    await supabase.from('dose_events').insert({dose_instance_id:row.id,owner_id:row.owner_id,event_type:'escalation_sent',event_time:now,source:'system',client_event_id:crypto.randomUUID()});
    // TODO: resolve active caregiver relationships + active push tokens, then POST batches to Expo Push API.
    sent++;
  }
  return new Response(JSON.stringify({evaluated:rows?.length??0,markedForEscalation:sent}),{headers:{'content-type':'application/json'}});
});

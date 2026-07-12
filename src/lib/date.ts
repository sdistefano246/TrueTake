export const localDateKey = (d = new Date()) => {
  const y=d.getFullYear(); const m=String(d.getMonth()+1).padStart(2,'0'); const day=String(d.getDate()).padStart(2,'0');
  return `${y}-${m}-${day}`;
};
export function timeLabel(hhmm: string) {
  const [h,m]=hhmm.split(':').map(Number); return new Intl.DateTimeFormat(undefined,{hour:'numeric',minute:'2-digit'}).format(new Date(2000,0,1,h,m));
}
export function greeting(){ const h=new Date().getHours(); return h<12?'GOOD MORNING':h<18?'GOOD AFTERNOON':'GOOD EVENING'; }

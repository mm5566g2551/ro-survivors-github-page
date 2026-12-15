(()=>{
const cli=async()=>{const c=await window.roPlazaClient();return c.db};
window.roTowerLadder=async(season,job)=>{
  const db=await cli();
  const {data,error}=await db.rpc('ro_tower_ladder',{p_season:season||'current',p_job:job||'all'});
  if(error)throw error;
  return data;
};
window.roTowerStart=async(id)=>{try{const db=await cli();await db.rpc('ro_tower_start',{p_char_id:String(id)})}catch(err){console.warn('[tower start]',err&&err.message)}};
window.roTowerSubmit=async(ch,e,job,wave)=>{
  try{
    const score=Math.floor(Number(e&&e.score)||0);
    if(!ch||!ch.id||score<=0||!(wave>=1))return;
    const db=await cli();
    const run=async(j)=>db.rpc('ro_tower_submit',{p_char_id:String(ch.id),p_name:String(ch.name||''),p_job:String(j),p_score:score,p_wave:Math.floor(wave)});
    await run(job);
    if(job==='bard'||job==='dancer')return;
  }catch(err){console.warn('[tower ladder]',err&&err.message)}
};
})();

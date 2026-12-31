import{pick,bank,json}from"../_lib.js";
export async function onRequestPost({request,env}){const b=await request.json();
 if(b.action==="start"){const qs=pick(b.trade,b.exclude||[]);return json({questions:qs.map(({correctIndex,...q})=>q)});}
 if(b.action==="submit"){const all=Object.fromEntries(bank(b.trade).map(q=>[q.id,q]));let score=0;
  for(const a of b.answers||[])if(all[a.id]&&all[a.id].correctIndex===a.choice)score++;
  const total=(b.answers||[]).length||20,passed=score/total>=0.7;
  if(env.DB)await env.DB.prepare("INSERT INTO attempts(trade,score,total,passed) VALUES(?,?,?,?)").bind(b.trade,score,total,passed?1:0).run().catch(()=>{});
  return json({score,total,passed,passMark:70});}
 return json({error:"unknown action"},400);}

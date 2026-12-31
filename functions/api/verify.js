import{json}from"../_lib.js";
export async function onRequestGet({request,env}){const cert=new URL(request.url).searchParams.get("cert")||"";
 let row=null;if(env.DB)row=await env.DB.prepare("SELECT cert_number,holder_name,trade,score,total,status,payment_status,issued_at FROM certificates WHERE cert_number=?").bind(cert).first();
 if(!row&&cert==="NBU-2026-00001")row={cert_number:cert,holder_name:"James Wilson",trade:"Welder",score:17,total:20,status:"verified",payment_status:"paid"};
 if(env.DB)await env.DB.prepare("INSERT INTO verification_logs(cert_number,result) VALUES(?,?)").bind(cert,row?row.status:"not_found").run().catch(()=>{});
 return row?json({found:true,certificate:row}):json({found:false,message:"No matching certificate record found."},404);}

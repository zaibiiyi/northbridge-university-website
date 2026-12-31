import{json,sendBrevo,certHtml}from"../_lib.js";
export async function onRequestPost({request,env}){const b=await request.json();
 if(!b.name||!b.email||!b.phone||!b.trade)return json({error:"name, email, phone, trade required"},400);
 const cert_number="NBU-2026-"+String(Math.floor(10000+Math.random()*89999));
 const c={cert_number,holder_name:b.name,email:b.email,phone:b.phone,trade:b.trade,score:b.score,total:b.total||20,status:"pending_payment",payment_status:"pending"};
 if(env.DB)await env.DB.prepare("INSERT INTO certificates(cert_number,holder_name,email,phone,trade,score,total) VALUES(?,?,?,?,?,?,?)").bind(cert_number,b.name,b.email,b.phone,b.trade,b.score,c.total).run();
 const mail=await sendBrevo(env,{to:b.email,subject:"Congratulations — your Northbridge certificate",html:certHtml(c)});
 if(env.DB)await env.DB.prepare("INSERT INTO email_outbox(cert_number,to_email,subject,html,status,message_id,error) VALUES(?,?,?,?,?,?,?)").bind(cert_number,b.email,"Congratulations",certHtml(c),mail.sent?"sent":"queued",mail.messageId||null,mail.error||null).run().catch(()=>{});
 return json({certificate:c,email:mail,checkoutUrl:`https://zaibiiyi.github.io/pakgulf-tools/forgebridge/checkout.html?cert=${encodeURIComponent(cert_number)}&email=${encodeURIComponent(b.email)}`});}

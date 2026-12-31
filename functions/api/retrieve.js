import{json}from"../_lib.js";
export async function onRequestGet({request,env}){const u=new URL(request.url),cert=u.searchParams.get("cert")||"",email=(u.searchParams.get("email")||"").toLowerCase();
 let row=null;if(env.DB)row=await env.DB.prepare("SELECT * FROM certificates WHERE cert_number=?").bind(cert).first();
 if(!row)return json({found:false,message:"No matching certificate record found."},404);
 const emailMatch=email&&row.email.toLowerCase()===email;
 const{email:_e,phone:_p,...pub}=row;
 return json({found:true,certificate:pub,emailMatch,canPay:!!emailMatch&&row.payment_status!=="paid",canDownload:!!emailMatch&&row.payment_status==="paid",
 checkoutUrl:emailMatch?`https://zaibiiyi.github.io/pakgulf-tools/forgebridge/checkout.html?cert=${encodeURIComponent(cert)}&email=${encodeURIComponent(email)}`:null});}

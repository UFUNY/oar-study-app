// No SDK/dependency. Nothing is sent unless all operator-supplied settings exist.
export function createMailer({provider,apiKey,from,appOrigin,fetcher=fetch}={}){
  if(!provider||!apiKey||!from||!appOrigin)return null;
  const origin=new URL(appOrigin);
  if(!['resend','brevo'].includes(provider)||origin.protocol!=='https:'||origin.origin!==appOrigin||! /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(from))throw Error('Email requires a supported provider, exact HTTPS APP_ORIGIN and valid MAIL_FROM email.');
  return {async send({to,purpose,token}){
    if(!['verify','reset','changed'].includes(purpose))throw Error('Invalid email purpose');
    const verify=purpose==='verify';
    const link=appOrigin+'/account#'+(verify?'verify':'reset')+'='+encodeURIComponent(token);
    const subject=purpose==='changed'?'Your OAR Study password was changed':verify?'Verify your OAR Study email':'Reset your OAR Study password';
    const text=purpose==='changed'?`Your OAR Study password was changed and all previous sessions were signed out. If you did not make this change, request password recovery immediately at ${appOrigin} and secure your email account. This message contains no password or sign-in link.`:verify?`Confirm your email address for OAR Study. Sign in to your account, then confirm using this link:\n\n${link}\n\nThis link expires in 24 hours and works once. If you did not request it, ignore this email. Opening the link alone does not verify an account.`:`A password reset was requested for your OAR Study account. Choose a new password here:\n\n${link}\n\nThis link expires in 30 minutes and works once. Resetting signs out all existing sessions. If you did not request this, ignore the email; your password stays unchanged.`;
    const brevo=provider==='brevo';
    const response=await fetcher(brevo?'https://api.brevo.com/v3/smtp/email':'https://api.resend.com/emails',{method:'POST',redirect:'error',headers:{...(brevo?{'api-key':apiKey}:{Authorization:'Bearer '+apiKey}),'Content-Type':'application/json'},body:JSON.stringify(brevo?{sender:{name:'OAR Study',email:from},to:[{email:to}],subject,textContent:text}:{from:'OAR Study <'+from+'>',to:[to],subject,text}),signal:AbortSignal.timeout(10000)});
    if(!response.ok)throw Error('Email delivery unavailable'); // Do not log provider payloads or links.
  }};
}

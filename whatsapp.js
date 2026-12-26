const {default:makeWASocket,useMultiFileAuthState,DisconnectReason,fetchLatestBaileysVersion}=require('@whiskeysockets/baileys');
const pino=require('pino');
const path=require('path');
const fs=require('fs');
const {handleMessage}=require('./commands');
const authDir=path.join(__dirname,'session');
let sock=null, pairing=false, connected=false, reconnectTimer=null, currentPhone='';
function getStatus(){return {connected,pairing,phone:currentPhone?currentPhone.slice(-4).padStart(currentPhone.length,'*'):null};}
async function bootSocket(phoneForPairing){
  fs.mkdirSync(authDir,{recursive:true});
  const {state,saveCreds}=await useMultiFileAuthState(authDir);
  let version;
  try { ({version}=await fetchLatestBaileysVersion()); } catch(e) { console.log('Using default WA version'); }
  sock=makeWASocket({version,auth:state,logger:pino({level:'silent'}),printQRInTerminal:false,browser:['NIAZI X MD','Chrome','1.0.0'],markOnlineOnConnect:false,syncFullHistory:false});
  sock.ev.on('creds.update',saveCreds);
  sock.ev.on('messages.upsert',async({messages,type})=>{
    if(type!=='notify') return;
    for(const msg of messages){try{await handleMessage(sock,msg);}catch(e){console.error('Command error:',e.message);}}
  });
  sock.ev.on('connection.update',({connection,lastDisconnect})=>{
    if(connection==='open'){connected=true;pairing=false;console.log('WhatsApp connected.');}
    if(connection==='close'){
      connected=false;
      const code=lastDisconnect?.error?.output?.statusCode;
      console.log('WhatsApp closed:',code||'unknown');
      if(code!==DisconnectReason.loggedOut&&!reconnectTimer){
        reconnectTimer=setTimeout(()=>{reconnectTimer=null;bootSocket().catch(e=>console.error('Reconnect failed:',e.message));},5000);
      }
    }
  });
  if(phoneForPairing&&!state.creds.registered){
    await new Promise(resolve=>setTimeout(resolve,1500));
    const code=await sock.requestPairingCode(phoneForPairing);
    return String(code).match(/.{1,4}/g).join('-');
  }
  return null;
}
async function startPairing(phone){
  if(pairing) throw new Error('Pairing pehle se process mein hai.');
  if(connected) throw new Error('Bot pehle se connected hai.');
  pairing=true;currentPhone=phone;
  try {const code=await bootSocket(phone);if(!code)throw new Error('Pairing code nahi mila.');return code;}
  catch(e){pairing=false;throw e;}
}
module.exports={startPairing,getStatus};

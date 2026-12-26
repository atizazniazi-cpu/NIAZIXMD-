const PREFIX=process.env.PREFIX||'.';
const OWNER=(process.env.OWNER_NUMBER||'923220225993').replace(/\D/g,'')+'@s.whatsapp.net';
const BOT=process.env.BOT_NAME||'NIAZI X MD';
const started=Date.now();
const menu=`╭━━〔 *${BOT}* 〕━━╮
┃ ✦ Prefix: ${PREFIX}
┃ ✦ Owner: NIAZI-MD
╰━━━━━━━━━━━━━━╯

*GENERAL*
.ping .alive .menu .owner .about
.runtime .jid .date .time .repo .support .quote
.groupinfo .admins .link

*GROUP ADMIN*
.add .kick .promote .demote
.tagall .hidetag .mute .unmute
.lock .unlock .revoke

_MADE WITH ❤️ BY NIAZI-MD_`;
function admin(meta,jid){return !!meta?.participants?.some(p=>p.id===jid&&(p.admin==='admin'||p.admin==='superadmin'));}
async function handleMessage(sock,msg){
 if(!msg.message||msg.key.fromMe)return;
 const jid=msg.key.remoteJid;if(!jid||jid==='status@broadcast')return;
 const sender=msg.key.participant||jid;
 const body=msg.message.conversation||msg.message.extendedTextMessage?.text||msg.message.imageMessage?.caption||msg.message.videoMessage?.caption||'';
 if(!body.startsWith(PREFIX))return;
 const [raw,...args]=body.slice(PREFIX.length).trim().split(/\s+/);const cmd=(raw||'').toLowerCase();
 const group=jid.endsWith('@g.us'),owner=sender.split('@')[0]===OWNER.split('@')[0];
 const reply=(text,options={})=>sock.sendMessage(jid,{text:String(text),...options},{quoted:msg});
 const meta=group?await sock.groupMetadata(jid).catch(()=>null):null;
 const botJid=sock.user?.id?.replace(/:\d+/,'');
 const botAdmin=group&&admin(meta,botJid),senderAdmin=group&&(admin(meta,sender)||owner);
 switch(cmd){
 case 'menu':case 'help':return reply(menu);
 case 'ping':return reply('🏓 Pong! NIAZI X MD is online.');
 case 'alive':return reply('✅ NIAZI X MD is active.');
 case 'owner':return reply('👑 Owner: NIAZI-MD\nhttps://wa.me/'+OWNER.split('@')[0]);
 case 'about':return reply(BOT+'\nWhatsApp Multi-Device Bot\nPrefix: '+PREFIX);
 case 'runtime':return reply('⏱️ Uptime: '+Math.floor((Date.now()-started)/1000)+' seconds');
 case 'date':return reply('📅 '+new Date().toLocaleDateString());
 case 'time':return reply('🕒 '+new Date().toLocaleTimeString());
 case 'jid':return reply('Chat: '+jid+'\nSender: '+sender);
 case 'repo':return reply('https://github.com/atizazniazi-cpu/NIAZIXMD-');
 case 'support':return reply('Support: contact NIAZI-MD.');
 case 'quote':return reply('“Success comes from consistency.”\n— NIAZI X MD');
 case 'groupinfo':
  if(!group)return reply('Ye command sirf group mein chalega.');
  return reply('👥 '+meta.subject+'\nMembers: '+meta.participants.length);
 case 'admins':
  if(!group)return reply('Sirf group mein.');
  {const admins=meta.participants.filter(p=>p.admin);return reply('Group admins:\n'+admins.map(p=>'• @'+p.id.split('@')[0]).join('\n'),{mentions:admins.map(p=>p.id)});}
 case 'link':
  if(!group)return reply('Sirf group mein.');
  if(!botAdmin)return reply('Bot ko admin banayein.');
  return reply('https://chat.whatsapp.com/'+await sock.groupInviteCode(jid));
 case 'tagall':case 'hidetag':
  if(!group)return reply('Sirf group mein.');
  if(!senderAdmin)return reply('Sirf group admin ye command chala sakta hai.');
  if(!botAdmin)return reply('Bot ko admin banayein.');
  return sock.sendMessage(jid,{text:(args.join(' ')||'Attention everyone!'),mentions:meta.participants.map(p=>p.id)});
 case 'add':case 'kick':case 'promote':case 'demote':
  if(!group)return reply('Sirf group mein.');
  if(!senderAdmin)return reply('Sirf group admin ye command chala sakta hai.');
  if(!botAdmin)return reply('Bot ko admin banayein.');
  {const quoted=msg.message.extendedTextMessage?.contextInfo?.participant;const target=quoted||(args[0]?args[0].replace(/\D/g,'')+'@s.whatsapp.net':null);if(!target)return reply('Number dein ya member ke message par reply karein.');const action={add:'add',kick:'remove',promote:'promote',demote:'demote'}[cmd];const result=await sock.groupParticipantsUpdate(jid,[target],action);return reply(JSON.stringify(result));}
 case 'mute':case 'unmute':case 'lock':case 'unlock':case 'revoke':
  if(!group)return reply('Sirf group mein.');
  if(!senderAdmin)return reply('Sirf group admin ye command chala sakta hai.');
  if(!botAdmin)return reply('Bot ko admin banayein.');
  if(cmd==='mute'||cmd==='lock'){await sock.groupSettingUpdate(jid,'announcement');return reply('Group locked. Sirf admins message kar sakte hain.');}
  if(cmd==='unmute'||cmd==='unlock'){await sock.groupSettingUpdate(jid,'not_announcement');return reply('Group unlocked.');}
  await sock.groupRevokeInvite(jid);return reply('Invite link reset ho gaya.');
 default:return;
 }
}
module.exports={handleMessage};

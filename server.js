require('dotenv').config();
const express = require('express');
const path = require('path');
const { startPairing, getStatus } = require('./whatsapp');
const app = express();
app.use(express.json({limit:'32kb'}));
app.use(express.static(path.join(__dirname,'public')));
app.get('/api/status',(_req,res)=>res.json(getStatus()));
app.post('/api/pair',async(req,res)=>{
  try {
    const phone=String(req.body.phone||'').replace(/\\D/g,'');
    if(!/^\\d{10,15}$/.test(phone)) return res.status(400).json({ok:false,error:'Country code ke sath valid number likhein. Spaces aur + na dein.'});
    const code=await startPairing(phone);
    res.json({ok:true,code,message:'WhatsApp > Linked devices > Link a device > Link with phone number mein code enter karein.'});
  } catch(e) { console.error(e); res.status(500).json({ok:false,error:e.message||'Pairing failed'}); }
});
app.get('/health',(_req,res)=>res.json({ok:true,name:process.env.BOT_NAME||'NIAZI X MD'}));
const port=Number(process.env.PORT||3000);
app.listen(port,'0.0.0.0',()=>console.log('NIAZI X MD panel running on '+port));

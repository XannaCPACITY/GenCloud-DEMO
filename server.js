// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcrypt');

const app = express();
const uploadDir = path.join(__dirname, 'uploads');
if(!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

app.use(express.json());
app.use(express.static('public')); // para css, js, html

// REGISTRO
app.post('/api/register', async (req,res)=>{
  const { username, nickname, password, avatar } = req.body;
  if(!username || !password) return res.status(400).json({ok:false,msg:'Faltan datos'});

  const userFile = path.join(uploadDir, username + '.json');
  if(fs.existsSync(userFile)) return res.status(400).json({ok:false,msg:'Usuario ya existe'});

  const hashed = await bcrypt.hash(password,10);

  let avatarFile = null;
  if(avatar){
    const base64Data = avatar.replace(/^data:image\/png;base64,/, '');
    avatarFile = username + '.png';
    fs.writeFileSync(path.join(uploadDir, avatarFile), base64Data, 'base64');
  }

  const userData = { username, nickname, password: hashed, avatar: avatarFile, date: new Date().toISOString() };
  fs.writeFileSync(userFile, JSON.stringify(userData,null,2));
  res.json({ok:true});
});

// LOGIN
app.post('/api/login', async (req,res)=>{
  const { username, password } = req.body;
  const userFile = path.join(uploadDir, username + '.json');
  if(!fs.existsSync(userFile)) return res.status(400).json({ok:false,msg:'Usuario no existe'});

  const data = JSON.parse(fs.readFileSync(userFile));
  const match = await bcrypt.compare(password, data.password);
  if(!match) return res.status(400).json({ok:false,msg:'Contraseña incorrecta'});

  res.json({ok:true, nickname:data.nickname, avatar:data.avatar});
});

app.listen(3000,()=>console.log('Servidor corriendo en puerto 3000'));

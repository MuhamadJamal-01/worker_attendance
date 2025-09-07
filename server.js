const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const Database = require('better-sqlite3');
const path = require('path');

const dbFile = path.join(__dirname, 'attendance_v2.db');
const db = new Database(dbFile);

// init tables
db.exec(`CREATE TABLE IF NOT EXISTS admins (id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE, password TEXT);
CREATE TABLE IF NOT EXISTS workers (id TEXT PRIMARY KEY, name TEXT NOT NULL, role TEXT, start_date TEXT, employment TEXT);
CREATE TABLE IF NOT EXISTS attendance (id INTEGER PRIMARY KEY AUTOINCREMENT, worker_id TEXT NOT NULL, date TEXT NOT NULL, status TEXT NOT NULL, note TEXT, UNIQUE(worker_id,date));`);

// create default admin if not exists
const adminExists = db.prepare('SELECT COUNT(*) as c FROM admins').get().c;
if(adminExists === 0){
  db.prepare('INSERT INTO admins (username,password) VALUES (?,?)').run('admin','admin123');
}

const app = express();
app.use(cors());
app.use(bodyParser.json());

// workers
app.get('/api/workers', (req,res)=>{
  const rows = db.prepare('SELECT * FROM workers').all();
  res.json(rows);
});
app.post('/api/workers', (req,res)=>{
  const {id, name, role, start_date, employment} = req.body;
  if(!id || !name) return res.status(400).json({error:'id and name required'});
  db.prepare('INSERT OR REPLACE INTO workers (id,name,role,start_date,employment) VALUES (?,?,?,?,?)').run(id,name,role,start_date,employment);
  res.json({ok:true});
});
app.delete('/api/workers/:id', (req,res)=>{
  const id = req.params.id;
  db.prepare('DELETE FROM workers WHERE id = ?').run(id);
  db.prepare('DELETE FROM attendance WHERE worker_id = ?').run(id);
  res.json({ok:true});
});

// attendance
app.get('/api/attendance', (req,res)=>{
  const {start,end} = req.query;
  if(start && end){
    const rows = db.prepare('SELECT * FROM attendance WHERE date BETWEEN ? AND ?').all(start,end);
    return res.json(rows);
  }
  const rows = db.prepare('SELECT * FROM attendance').all();
  res.json(rows);
});
app.post('/api/attendance', (req,res)=>{
  const {worker_id, date, status, note} = req.body;
  if(!worker_id || !date || !status) return res.status(400).json({error:'worker_id, date, status required'});
  db.prepare('INSERT INTO attendance (worker_id,date,status,note) VALUES (?,?,?,?) ON CONFLICT(worker_id,date) DO UPDATE SET status=excluded.status, note=excluded.note').run(worker_id,date,status,note||'');
  res.json({ok:true});
});

// simple admin auth (very basic - for demo only)
app.post('/api/admin/login', (req,res)=>{
  const {username,password} = req.body;
  const row = db.prepare('SELECT * FROM admins WHERE username = ? AND password = ?').get(username,password);
  if(row) return res.json({ok:true, username: row.username});
  res.status(401).json({error:'invalid'});
});

// static frontend (optional)
app.use('/', express.static(path.join(__dirname,'../frontend')));

const port = process.env.PORT || 4000;
app.listen(port, ()=> console.log('Attendance backend listening on http://localhost:'+port));

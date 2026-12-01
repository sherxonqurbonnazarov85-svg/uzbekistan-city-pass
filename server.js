const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const Database = require("better-sqlite3");
const crypto = require("crypto");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || "").replace(/\/$/,"");
const PARTNER_PIN = process.env.PARTNER_PIN || "CHANGE-ME-1234";
const db = new Database(process.env.DB_PATH || "citypass.db");
db.pragma("journal_mode = WAL");
db.exec(`
CREATE TABLE IF NOT EXISTS passes (
 code TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL,
 package_days INTEGER NOT NULL, price_uzs INTEGER NOT NULL,
 created_at TEXT NOT NULL, expires_at TEXT NOT NULL,
 status TEXT NOT NULL DEFAULT 'active', used_at TEXT
);
`);
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:"30kb"}));
app.use(express.static(path.join(__dirname,"public")));
app.use("/api/",rateLimit({windowMs:60*1000,max:60,standardHeaders:true,legacyHeaders:false}));

const packages = {1:49000,2:79000,3:99000};
const getPass = db.prepare("SELECT code,name,email,package_days,price_uzs,created_at,expires_at,status,used_at FROM passes WHERE code=?");
app.get("/api/health",(req,res)=>res.json({ok:true,service:"Uzbekistan City Pass API"}));
app.get("/api/services",(req,res)=>res.json([
 {id:"heritage",name:"Madaniy meros",category:"Tarix",description:"Tarixiy maskanlar va madaniy tajribalar."},
 {id:"craft",name:"Hunarmandchilik",category:"Mahalliy tajriba",description:"Ustaxona tashrifi va mahorat darslari."},
 {id:"food",name:"Gastronomiya",category:"Taom",description:"Milliy taomlar va mahalliy oshxona."},
 {id:"guides",name:"Gid va ekskursiyalar",category:"Sayohat",description:"Mahalliy gidlar bilan shahar sayohati."},
 {id:"guesthouses",name:"Oilaviy mehmon uylari",category:"Turar joy",description:"Mahalliy mehmondo‘stlik."},
 {id:"activities",name:"Mahalliy faoliyat",category:"Faoliyat",description:"Shahar bo‘ylab qiziqarli tajribalar."}
]));
app.post("/api/passes",(req,res)=>{
 const {name,email,days}=req.body||{};
 const d=Number(days);
 if(typeof name!=="string"||name.trim().length<2||name.length>100) return res.status(400).json({error:"Ismni to‘g‘ri kiriting."});
 if(typeof email!=="string"||email.length>200||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({error:"Email manzil noto‘g‘ri."});
 if(!packages[d]) return res.status(400).json({error:"Pass muddati noto‘g‘ri."});
 const code="UCP-"+crypto.randomBytes(5).toString("hex").toUpperCase();
 const created=new Date(), expires=new Date(created.getTime()+d*24*60*60*1000);
 db.prepare("INSERT INTO passes(code,name,email,package_days,price_uzs,created_at,expires_at) VALUES(?,?,?,?,?,?,?)")
 .run(code,name.trim(),email.trim(),d,packages[d],created.toISOString(),expires.toISOString());
 const origin=BASE_URL||`${req.protocol}://${req.get("host")}`;
 res.status(201).json({code,name:name.trim(),days:d,price_uzs:packages[d],created_at:created.toISOString(),expires_at:expires.toISOString(),url:`${origin}/p/${code}`,payment_status:"unpaid_demo"});
});
app.get("/api/passes/:code",(req,res)=>{
 const p=getPass.get(req.params.code.toUpperCase());
 if(!p) return res.status(404).json({error:"Pass topilmadi."});
 res.json(p);
});
function partnerAuth(req,res,next){
 const pin=req.get("x-partner-pin")||req.body?.pin;
 if(!PARTNER_PIN||PARTNER_PIN==="CHANGE-ME-1234"||pin!==PARTNER_PIN) return res.status(401).json({error:"Hamkor PIN noto‘g‘ri yoki serverda o‘zgartirilmagan."});
 next();
}
app.post("/api/partner/verify",partnerAuth,(req,res)=>{
 const code=String(req.body?.code||"").trim().toUpperCase();
 const p=getPass.get(code);
 if(!p) return res.status(404).json({error:"Bunday pass topilmadi."});
 if(new Date(p.expires_at)<new Date()) return res.status(400).json({error:"Pass muddati tugagan.",pass:p});
 if(p.status==="used") return res.status(409).json({error:"Bu pass avval ishlatilgan.",pass:p});
 db.prepare("UPDATE passes SET status='used',used_at=? WHERE code=?").run(new Date().toISOString(),code);
 res.json({ok:true,message:"Pass muvaffaqiyatli tasdiqlandi.",pass:getPass.get(code)});
});
app.get("/api/partner/stats",partnerAuth,(req,res)=>{
 res.json({created:db.prepare("SELECT COUNT(*) n FROM passes").get().n,used:db.prepare("SELECT COUNT(*) n FROM passes WHERE status='used'").get().n,active:db.prepare("SELECT COUNT(*) n FROM passes WHERE status='active'").get().n});
});
app.get("/p/:code",(req,res)=>res.sendFile(path.join(__dirname,"public","pass.html")));
app.get("/scan",(req,res)=>res.sendFile(path.join(__dirname,"public","scan.html")));
app.get("*",(req,res)=>res.sendFile(path.join(__dirname,"public","index.html")));
app.listen(PORT,()=>console.log(`CITY PASS running on ${PORT}`));

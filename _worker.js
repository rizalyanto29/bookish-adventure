// full-worker.js
import { connect } from "cloudflare:sockets";

/* ========== Konfigurasi ========== */
const rootDomain = "konchils.qzz.io";
const serviceName = "siren";
const APP_DOMAIN = `${serviceName}.${rootDomain}`;

const apiKey = "f57793401d37f58d414fefb0ed7eec0483efe";
const apiEmail = "konchilckp@gmail.com";
const accountID = "c7211c553641b8c490214e324ce32590";
const zoneID = "a60cb2daa49a0b8ff90da35cfe5931eb";

const PORTS = [443, 80];
const HORSE = "vless";
const FLASH = "vmess";

const KV_PRX_URL =
  "https://raw.githubusercontent.com/konchils-404/silet/refs/heads/main/data/KvProxy.json";
const PRX_BANK_URL =
  "https://raw.githubusercontent.com/konchils-404/silet/refs/heads/main/data/proxy.txt";

const DNS_SERVER_ADDRESS = "1.1.1.1";
const DNS_SERVER_PORT = 53;

const WS_READY_STATE_OPEN = 1;
const WS_READY_STATE_CLOSING = 2;

const CORS_HEADER_OPTIONS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
  "Access-Control-Max-Age": "86400",
};

// cached
let cachedPrxList = [];
let prxIP = "";


// Konten HTML untuk generator sub link
const HTML_CONTENT = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>Sub Link Generator</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    :root{
      --primary:#06b6d4;
      --accent:#3b82f6;
      --bg:#0f172a;
      --card:rgba(17,24,39,0.85); /* Gelapkan latar belakang */
      --text:#e2e8f0;
      --text-secondary:#94a3b8;
      --radius:12px;
    }

    *{box-sizing:border-box;margin:0;padding:0}
    body{
      font-family:'Inter',sans-serif;
      background:linear-gradient(135deg,var(--bg),#1e293b);
      min-height:100vh;
      display:flex;
      justify-content:center;
      align-items:center;
      padding:24px;
      color:var(--text)
    }

    .container{
      width:100%;
      max-width:460px;
      background:var(--card);
      backdrop-filter:blur(16px);
      padding:32px;
      border: 2px solid rgba(6, 182, 212, 0.7); /* Border lebih jelas */
      box-shadow: 0 8px 25px rgba(6, 182, 212, 0.4); /* Bayangan lebih kuat */
      border-radius:var(--radius);
      animation:fadeIn .4s ease
    }

    @keyframes fadeIn{
      from{opacity:0;transform:translateY(8px)}
      to{opacity:1;transform:translateY(0)}
    }

    .header{text-align:center;margin-bottom:24px}
    .header h1{font-size:26px;font-weight:700;color:var(--primary)}

    .form-group{margin-bottom:20px}
    .form-group label{display:block;font-size:14px;font-weight:600;margin-bottom:6px;color:var(--text-secondary)}

    /* dropdown */
    .custom-select{
      position:relative;
      background:rgba(255,255,255,0.05);
      border:1px solid rgba(6,182,212,0.4);
      border-radius:var(--radius);
      padding:12px 42px 12px 12px;
      font-size:14px;
      cursor:pointer;
      transition:box-shadow .3s;
    }
    .custom-select:hover{box-shadow:0 0 10px rgba(6,182,212,0.6)}
    .custom-select::after{
      content:"▾";
      position:absolute;
      right:14px;
      top:50%;
      transform:translateY(-50%);
      font-size:14px;
      color:#67e8f9;
      transition:transform .2s;
      pointer-events:none;
    }
    .custom-select.active::after{
      transform:translateY(-50%) rotate(180deg);
    }
    .custom-select .options{
      display:none;
      position:absolute;
      top:110%;left:0;right:0;
      background:#1e293b;
      border:1px solid rgba(6,182,212,0.4);
      border-radius:var(--radius);
      max-height:220px;
      overflow-y:auto;
      z-index:999;
      animation:fadeIn .2s ease;
    }
    .custom-select .options li{
      padding:10px 12px;
      transition:background .2s;
      cursor:pointer;
    }
    .custom-select .options li:hover{background:rgba(6,182,212,0.25)}
    .custom-select.active .options{display:block}

    input[type="text"],input[type="number"]{
      width:100%;height:46px;
      padding:0 14px;
      font-size:14px;
      color:var(--text);
      background:rgba(255,255,255,0.05);
      border:1px solid rgba(6,182,212,0.4);
      border-radius:var(--radius);
      outline:none;
      transition:border .25s,box-shadow .25s;
    }
    input:focus{
      border-color:var(--primary);
      box-shadow:0 0 12px rgba(6,182,212,0.6)
    }

    .btn{
      width:100%;
      padding:14px;
      font-size:15px;
      font-weight:600;
      color:#fff;
      background:linear-gradient(135deg,var(--primary),var(--accent));
      border:none;
      border-radius:var(--radius);
      cursor:pointer;
      transition:transform .2s,box-shadow .2s;
    }
    .btn:hover{transform:translateY(-2px);box-shadow:0 8px 18px rgba(0,0,0,0.25)}

    .result-container{
      display:none;
      margin-top:20px;
      background:rgba(255,255,255,0.04);
      border:2px solid rgba(6,182,212,0.7); /* Border lebih jelas */
      box-shadow:0 8px 15px rgba(6,182,212,0.3); /* Bayangan pada hasil */
      border-radius:var(--radius);
      padding:16px;
    }
    .generated-link{
      font-family:monospace;
      font-size:13px;
      padding:12px;
      border-radius:8px;
      background:rgba(0,0,0,0.45);
      word-break:break-all;
      margin-bottom:12px;
      color:#67e8f9;
    }

    .button-group{display:flex;gap:10px}
    .action-btn{
      flex:1;
      padding:10px;
      font-size:14px;
      font-weight:600;
      border:none;
      border-radius:8px;
      cursor:pointer;
      transition:opacity .2s;
    }
    .copy-btn{background:#10b981;color:#fff}
    .open-btn{background:#f59e0b;color:#fff}
    .action-btn:hover{opacity:.9}

    .footer{text-align:center;font-size:12px;color:var(--text-secondary);margin-top:22px}
  </style>
</head>
<body>
  <div class="container">
    <div class="header"><h1>Sub Link</h1></div>

    <div class="form-group">
      <label>📱 Aplikasi</label>
      <div class="custom-select" data-name="format">
        <div class="selected">CLASH</div>
        <ul class="options">
          <li data-value="clash">CLASH</li>
          <li data-value="cmfa">CMFA</li>
          <li data-value="raw">RAW</li>
        </ul>
      </div>
      <input type="hidden" id="format" value="clash">
    </div>

    <div class="form-group">
      <label>🐞 Bug</label>
      <input type="text" id="bug" placeholder="contoh: ava.game.naver.com">
    </div>

    <div class="form-group">
      <label>🔗 Tipe Config</label>
      <div class="custom-select" data-name="protocol">
        <div class="selected">VLESS</div>
        <ul class="options">
          <li data-value="vless">VLESS</li>
          <li data-value="vmess">VMESS</li>
          <li data-value="trojan">TROJAN</li>
          <li data-value="ss">SHADOWSOCKS</li>
        </ul>
      </div>
      <input type="hidden" id="protocol" value="vless">
    </div>

    <div class="form-group">
      <label>🔒 TLS</label>
      <div class="custom-select" data-name="tls">
        <div class="selected">TRUE</div>
        <ul class="options">
          <li data-value="true">TRUE</li>
          <li data-value="false">FALSE</li>
        </ul>
      </div>
      <input type="hidden" id="tls" value="true">
    </div>

    <div class="form-group">
      <label>✨ Wildcard</label>
      <div class="custom-select" data-name="wildcard">
        <div class="selected">FALSE</div>
        <ul class="options">
          <li data-value="true">TRUE</li>
          <li data-value="false">FALSE</li>
        </ul>
      </div>
      <input type="hidden" id="wildcard" value="false">
    </div>

    <div class="form-group">
      <label>🌍 Negara</label>
      <div class="custom-select" data-name="country">
        <div class="selected">🌐 ALL COUNTRY</div>
        <ul class="options">
          <li data-value="ALL">🌐 ALL COUNTRY</li>
          <li data-value="ID">🇮🇩 INDONESIA</li>
          <li data-value="SG">🇸🇬 SINGAPORE</li>
          <li data-value="US">🇺🇸 UNITED STATES</li>
          <li data-value="JP">🇯🇵 JAPAN</li>
        </ul>
      </div>
      <input type="hidden" id="country" value="ALL">
    </div>

    <div class="form-group">
      <label>🌐 Domain</label>
      <div class="custom-select" id="domain-select" data-name="domain">
        <div class="selected">Loading...</div>
        <ul class="options"></ul>
      </div>
      <input type="hidden" id="domain">
    </div>

    <div class="form-group">
      <label>🔢 Jumlah Config</label>
      <input type="number" id="config-count" value="10" min="1" max="100">
    </div>

    <button class="btn" id="generate-btn">Generate</button>

    <div class="result-container" id="result-container">
      <div class="generated-link" id="generated-link"></div>
      <div class="button-group">
        <button class="action-btn copy-btn" id="copy-btn">Copy</button>
        <button class="action-btn open-btn" id="open-btn">Preview</button>
      </div>
    </div>

    <div class="footer">© 2025 VPN Config Generator</div>
  </div>

  <script>
    function initCustomSelect(select){
      const selected = select.querySelector(".selected");
      const options  = select.querySelector(".options");
      const hidden   = select.nextElementSibling;

      select.addEventListener("click", e=>{
        if(e.target.tagName === "LI"){
          selected.textContent = e.target.textContent;
          hidden.value         = e.target.dataset.value;
          select.classList.remove("active");
        }else{
          document.querySelectorAll(".custom-select")
            .forEach(s=> s!==select && s.classList.remove("active"));
          select.classList.toggle("active");
        }
      });
    }

    document.querySelectorAll(".custom-select").forEach(initCustomSelect);

    document.addEventListener("click",e=>{
      if(!e.target.closest(".custom-select")){
        document.querySelectorAll(".custom-select").forEach(s=>s.classList.remove("active"));
      }
    });

    document.getElementById("generate-btn").addEventListener("click",()=>{
      let bug=document.getElementById("bug").value.trim()||"ava.game.naver.com";
      let cc=document.getElementById("country").value;
      if(cc==="ALL") cc="ID,SG";
      let limit=parseInt(document.getElementById("config-count").value,10);
      if(limit>100)limit=100;if(limit<1)limit=1;
      let tlsValue = document.getElementById("tls").value;
      let port = tlsValue === "true" ? "443" : "80";
      
      const params=new URLSearchParams({
        format:document.getElementById("format").value,
        bug:bug,
        vpn:document.getElementById("protocol").value,
        tls:tlsValue,
        wildcard:document.getElementById("wildcard").value,
        cc:cc||"ID",
        domain:document.getElementById("domain").value,
        limit:limit,
        port: port
      });
      const url=window.location.origin+"/api/v1/sub?"+params;
      document.getElementById("generated-link").textContent=url;
      document.getElementById("result-container").style.display="block";
    });

    document.getElementById("copy-btn").addEventListener("click",()=>navigator.clipboard.writeText(document.getElementById("generated-link").textContent));
    document.getElementById("open-btn").addEventListener("click",()=>window.open(document.getElementById("generated-link").textContent+"&preview=true","_blank"));

    async function loadDomains(){
      const select=document.getElementById("domain-select");
      const selected=select.querySelector(".selected");
      const options=select.querySelector(".options");
      const hidden=document.getElementById("domain");
      try{
        const res=await fetch("/list-domains");
        if(res.ok){
          let domains=await res.json();
          if(Array.isArray(domains)&&domains.length>0){
            options.innerHTML="";
            domains.forEach(d=>{
              const li=document.createElement("li");
              li.dataset.value=d;
              li.textContent=d;
              options.appendChild(li);
            });
            selected.textContent=domains[0];
            hidden.value=domains[0];
            return;
          }
        }
        selected.textContent="Tidak ada domain";
        hidden.value="";
      }catch(e){
        console.error("Gagal load domains",e);
        selected.textContent="Error load domain";
        hidden.value="";
      }
    }
    loadDomains();
  </script>
</body>
</html>`;

// PORTFOLIO
const PORTFOLIO_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>Konchils Portfolio</title>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"/>
  <link rel="stylesheet" href="https://cdn.datatables.net/1.13.4/css/jquery.dataTables.min.css"/>
  <style>
    :root{
      --bg-dark:#0f172a;
      --bg-card:#1f2937;
      --border:#334155;
      --primary:#06b6d4;
      --secondary:#3b82f6;
      --green:#22c55e;
      --text-light:#e2e8f0;
      --text-muted:#94a3b8;
    }
    *{scroll-behavior:smooth;}
    body{
      margin:0;
      font-family:'Poppins',sans-serif;
      background:linear-gradient(-45deg,#0f172a,#1f2937,#111827,#0f172a);
      background-size:400% 400%;
      animation:bgMove 20s ease infinite;
      color:var(--text-light);
      overflow-x:hidden;
    }

    /* Background Animate */
    @keyframes bgMove {
      0%{background-position:0% 50%;}
      50%{background-position:100% 50%;}
      100%{background-position:0% 50%;}
    }

    #bgCanvas {
      position: fixed;
      top:0;left:0;
      width:100%;height:100%;
      z-index:-2;
    }

    /* Shooting star */
    .shooting-star {
      position: fixed;
      top: -100px;
      width: 2px;
      height: 80px;
      background: linear-gradient(180deg, transparent, #06b6d4);
      animation: fall 4s linear infinite;
      opacity:0.6;
      z-index:-1;
    }
    @keyframes fall {
      from { transform: translateY(0); opacity:0.8; }
      to { transform: translateY(800px); opacity:0; }
    }

    /* Fade In Up */
    @keyframes fadeInUp {
      0% {opacity:0; transform:translateY(20px) scale(0.98);}
      100% {opacity:1; transform:translateY(0) scale(1);}
    }

    /* Reveal on scroll */
    .reveal {
      opacity: 0;
      transform: translateY(30px);
      transition: all 0.8s ease;
    }
    .reveal.visible {
      opacity: 1;
      transform: translateY(0);
    }

    /* Neon Pulse */
    @keyframes neonPulse {
      0%,100%{box-shadow:0 0 10px var(--primary),0 0 20px var(--secondary);}
      50%{box-shadow:0 0 20px var(--secondary),0 0 40px var(--primary);}
    }

    /* Menu Styles - HANYA HAMBURGER YANG DIKECILKAN */
    .menu-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 1000;
    }

    .menu-toggle {
      background: rgba(31, 41, 55, 0.8);
      border: 1px solid var(--border);
      border-radius: 8px;
      width: 35px; /* DIKECILKAN dari 45px */
      height: 35px; /* DIKECILKAN dari 45px */
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      transition: all 0.3s ease;
      backdrop-filter: blur(10px);
    }

    .menu-toggle:hover {
      background: var(--bg-card);
      border-color: var(--primary);
      transform: scale(1.05);
    }

    .menu-toggle span {
      display: block;
      width: 16px; /* DIKECILKAN dari 20px */
      height: 1.5px; /* DIKECILKAN dari 2px */
      background: var(--text-light);
      margin: 1.5px 0; /* DIKECILKAN dari 2px */
      transition: all 0.3s ease;
      border-radius: 1px;
    }

    .menu-toggle.active span:nth-child(1) {
      transform: rotate(45deg) translate(4px, 4px); /* DIKECILKAN dari (5px, 5px) */
    }

    .menu-toggle.active span:nth-child(2) {
      opacity: 0;
    }

    .menu-toggle.active span:nth-child(3) {
      transform: rotate(-45deg) translate(5px, -5px); /* DIKECILKAN dari (7px, -6px) */
    }

    /* DROPDOWN TETAP SAMA seperti sebelumnya */
    .menu-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      margin-top: 10px;
      background: rgba(31, 41, 55, 0.95);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 10px 0;
      min-width: 180px;
      backdrop-filter: blur(15px);
      opacity: 0;
      visibility: hidden;
      transform: translateY(-10px);
      transition: all 0.3s ease;
    }

    .menu-dropdown.active {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .menu-dropdown a {
      display: block;
      padding: 12px 20px;
      color: var(--text-light);
      text-decoration: none;
      transition: all 0.3s ease;
      font-size: 14px;
      border-left: 3px solid transparent;
    }

    .menu-dropdown a:hover {
      background: rgba(6, 182, 212, 0.1);
      color: var(--primary);
      border-left-color: var(--primary);
      padding-left: 25px;
    }

    .menu-dropdown a i {
      margin-right: 10px;
      width: 16px;
      text-align: center;
    }

    .content {width: 90%;max-width: 800px;margin: 0 auto;}

    .hero{
      display:flex;
      flex-direction:column;
      justify-content:center;
      align-items:center;
      text-align:center;
      padding:30px 20px 10px;
      animation: fadeInUp 1s ease;
      position: relative;
      z-index:1;
    }
    .hero img{
      width:120px;height:120px;border-radius:50%;
      border:3px solid var(--primary);
      margin-bottom:15px;
      box-shadow:0 0 15px rgba(6,182,212,0.4);
      transition: transform .4s;
    }
    .hero img:hover{transform: rotate(5deg) scale(1.05);}
    h1{font-size:26px;color:var(--primary);margin-bottom:10px;}

    /* Typing effect tanpa garis | */
    .typing {
      font-size:14px;
      color:#cbd5e1;
      margin-bottom:20px;
      max-width:400px;
      white-space:nowrap;
      overflow:hidden;
      width:0;
      animation:typing 4s steps(30,end) 1s forwards;
    }
    @keyframes typing{to{width:100%;}}

    .btn{
      display:inline-block;
      padding:12px 24px;
      border-radius:25px;
      background:linear-gradient(135deg,var(--primary),var(--secondary));
      color:#fff;
      font-weight:600;
      font-size:14px;
      text-decoration:none;
      animation:neonPulse 2s infinite;
      transition:.3s;
    }
    .btn:hover{transform:scale(1.05) translateY(-2px);}
    .social{margin-top:15px;}
    .social a{color:var(--text-muted);margin:0 10px;font-size:22px;transition:.3s;}
    .social a:hover{color:var(--primary);transform:scale(1.2) rotate(10deg);}

    .stats{display:flex;flex-direction:column;gap:20px;margin:30px auto;}
    .stat-card, .proxy-card{
      flex:1;
      background:var(--bg-card);
      border:1px solid var(--border);
      border-radius:16px;
      padding:20px;
      text-align:center;
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
      min-width:220px;
    }
    .stat-card:hover, .proxy-card:hover{transform:translateY(-5px) scale(1.02);transition:.3s;}

    .stat-card h3{margin:0;font-size:16px;}
    .stat-card p{margin:8px 0 0;font-size:20px;font-weight:600;color:#fff;}
    .stat-requests h3{color:var(--primary);}
    .stat-bandwidth h3{color:var(--green);}

    .proxy-card h2{margin-bottom:15px;color:var(--primary);font-size:18px;text-align:center;}
    .table-wrapper{overflow-x:auto;}
    table.dataTable{color:var(--text-light)!important;font-size:13px;width:100%;}
    table.dataTable thead th{background:var(--bg-dark);color:var(--primary);text-align:center;}
    #proxyTable tbody tr{transition:.3s;}
    #proxyTable tbody tr:hover{background-color:rgba(6,182,212,0.1)!important;box-shadow:0 0 10px rgba(6,182,212,0.5);}
    .copy-btn{
      cursor:pointer;background:var(--primary);color:#fff;border:none;border-radius:6px;
      padding:4px 8px;font-size:12px;transition:.2s;
    }
    .copy-btn:hover{opacity:0.9; transform:scale(1.1);}
    .latency.green{color:#22c55e;font-weight:600;}
    .latency.yellow{color:#eab308;font-weight:600;}
    .latency.red{color:#ef4444;font-weight:600;}
    @media(max-width:600px){.stats{flex-direction:column;gap:12px;}.stat-card p{font-size:18px;}}

    footer{
      margin-top:40px;text-align:center;font-size:13px;color:var(--text-muted);
      padding:15px 10px;border-top:1px solid var(--border);
      animation: fadeInUp 0.8s ease forwards 0.8s;
    }
    footer a{color:var(--primary);text-decoration:none;transition:.3s;}
    footer a:hover{color:var(--secondary);}
  </style>
</head>
<body>
  <canvas id="bgCanvas"></canvas>
  
  <!-- Menu di kanan atas - HANYA HAMBURGER YANG DIKECILKAN -->
  <div class="menu-container">
    <div class="menu-toggle" id="menuToggle">
      <span></span>
      <span></span>
      <span></span>
    </div>
    <div class="menu-dropdown" id="menuDropdown">
      <a href="/"><i class="fas fa-home"></i> Home</a>
      <a href="/vpn"><i class="fas fa-shield-alt"></i> VPN Generator</a>
      <a href="/sidompul"><i class="fas fa-sim-card"></i> Sidompul</a>
      <a href="/add"><i class="fas fa-globe"></i> Domain</a>
      <a href="#proxy"><i class="fas fa-database"></i> Proxy List</a>
    </div>
  </div>

  <div class="shooting-star" style="left:20%; animation-delay:0s;"></div>
  <div class="shooting-star" style="left:50%; animation-delay:2s;"></div>
  <div class="shooting-star" style="left:80%; animation-delay:4s;"></div>

  <div class="hero">
    <img src="https://i.ibb.co.com/B51L27yB/IMG-20250917-171056.jpg" alt="Foto Profil"/>
    <h1>Konchils Code</h1>
    <p class="typing">Bot • Worker • Automation</p>
    <a href="/vpn" class="btn">🔗 Generator Config</a>
    <div class="social">
      <a href="https://t.me/konchils" target="_blank"><i class="fa-brands fa-telegram"></i></a>
      <a href="https://github.com/konchils-404" target="_blank"><i class="fa-brands fa-github"></i></a>
    </div>
  </div>

  <div class="content">
    <div class="stats">
      <div class="stat-card stat-requests reveal">
        <h3>📊 Daily Requests</h3>
        <p id="daily-requests">--</p>
      </div>
      <div class="stat-card stat-bandwidth reveal">
        <h3>🌐 Daily Bandwidth</h3>
        <p id="daily-bandwidth">--</p>
      </div>
      <div class="proxy-card reveal" id="proxy">
        <h2>📚 Proxy Database</h2>
        <div class="table-wrapper">
          <table id="proxyTable" class="display">
            <thead>
              <tr>
                <th>Proxy</th>
                <th>Country</th>
                <th>ISP</th>
                <th>Latency</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <footer>
    © 2025 <a href="https://t.me/konchils" target="_blank">Konchils Code</a>. All rights reserved.
  </footer>

  <script src="https://code.jquery.com/jquery-3.6.0.min.js"></script>
  <script src="https://cdn.datatables.net/1.13.4/js/jquery.dataTables.min.js"></script>
  <script>
    // Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const menuDropdown = document.getElementById('menuDropdown');

    menuToggle.addEventListener('click', function() {
      this.classList.toggle('active');
      menuDropdown.classList.toggle('active');
    });

    // Close menu when clicking outside
    document.addEventListener('click', function(event) {
      if (!menuToggle.contains(event.target) && !menuDropdown.contains(event.target)) {
        menuToggle.classList.remove('active');
        menuDropdown.classList.remove('active');
      }
    });

    // Background Particles
    const canvas = document.getElementById("bgCanvas");
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let particles = [];
    for(let i=0;i<100;i++){
      particles.push({
        x:Math.random()*canvas.width,
        y:Math.random()*canvas.height,
        r:Math.random()*2+1,
        dx:(Math.random()-0.5)*0.5,
        dy:(Math.random()-0.5)*0.5
      });
    }
    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.fillStyle="rgba(6,182,212,0.8)";
      particles.forEach(p=>{
        ctx.beginPath();
        ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
        ctx.fill();
        p.x+=p.dx;p.y+=p.dy;
        if(p.x<0||p.x>canvas.width) p.dx*=-1;
        if(p.y<0||p.y>canvas.height) p.dy*=-1;
      });
      requestAnimationFrame(draw);
    }
    draw();
    window.addEventListener("resize",()=>{
      canvas.width=window.innerWidth;
      canvas.height=window.innerHeight;
    });

    // Scroll Reveal
    const observer = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },{threshold:0.1});
    document.querySelectorAll(".reveal").forEach(el=>{
      observer.observe(el);
    });
    // formatter
    function formatNumber(num) {
      if (!num || isNaN(num)) return "0";
      return new Intl.NumberFormat('id-ID').format(num);
    }

    function formatBytes(bytes, decimals = 2) {
      if (!bytes || bytes === 0) return '0 Bytes';
      
      const k = 1024;
      const dm = decimals < 0 ? 0 : decimals;
      const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
      
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      
      return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
    }
    
    // Load Statistics
    async function loadStats() {
      try {
        const response = await fetch('/stats');
        if (response.ok) {
          const data = await response.json();
          
          if (data.requests) {
            document.getElementById("daily-requests").innerHTML = formatNumber(data.requests);
          } else {
            document.getElementById("daily-requests").innerHTML = '<span class="error-text">Error</span>';
          }
          
          if (data.bandwidth) {
            // Jika bandwidth masih dalam bentuk bytes, format ulang
            let bandwidthValue = data.bandwidth;
            if (typeof data.bandwidth === 'number') {
              bandwidthValue = formatBytes(data.bandwidth);
            }
            document.getElementById("daily-bandwidth").innerHTML = bandwidthValue;
          } else {
            document.getElementById("daily-bandwidth").innerHTML = '<span class="error-text">Error</span>';
          }
        } else {
          // Fallback jika API error
          document.getElementById("daily-requests").innerHTML = '<span class="na-text">N/A</span>';
          document.getElementById("daily-bandwidth").innerHTML = '<span class="na-text">N/A</span>';
        }
      } catch (error) {
        console.error("Error loading stats:", error);
        document.getElementById("daily-requests").innerHTML = '<span class="error-text">Error</span>';
        document.getElementById("daily-bandwidth").innerHTML = '<span class="error-text">Error</span>';
      }
    }
    // Proxy Table
    function getFlagEmoji(cc){
      if(!cc) return '';
      return cc.toUpperCase().replace(/./g,c=>String.fromCodePoint(127397 + c.charCodeAt()));
    }
    function colorizeLatency(val){
      if(val==="timeout" || val==="error") return '<span class="latency red">'+val+'</span>';
      const num=parseInt(val);
      if(isNaN(num)) return val;
      if(num<100) return '<span class="latency green">'+val+'</span>';
      if(num<300) return '<span class="latency yellow">'+val+'</span>';
      return '<span class="latency red">'+val+'</span>';
    }
    async function getLatency(ip, port){
      try{
        const r = await fetch(\`/check?ip=\${ip}&port=\${port}\`);
        const j = await r.json();
        if(j.success && typeof j.response_time === 'number'){
          return j.response_time + ' ms';
        }
        return 'timeout';
      }catch{
        return 'error';
      }
    }
    async function loadProxy(){
      try{
        const res = await fetch('/api/proxy-list?limit=100');
        const data = await res.json();
        const rows = data.map(p => [
          \`\${p.prxIP}:\${p.prxPort}\`,
          \`\${getFlagEmoji(p.country)} \${p.country}\`,
          p.org,
          '<span class="latency" data-ip="'+p.prxIP+'" data-port="'+p.prxPort+'">Loading...</span>',
          '<button class="copy-btn" onclick="navigator.clipboard.writeText(\\''+p.prxIP+":"+p.prxPort+'\\')">📋</button>'
        ]);
        const table = $('#proxyTable').DataTable();
        table.clear().rows.add(rows).draw();
        $('#proxyTable').on('draw.dt', function(){
          $('#proxyTable tbody tr').each(function(){
            const cell = $(this).find('span.latency');
            if(cell.length && cell.text()==='Loading...'){
              const ip = cell.data('ip');
              const port = cell.data('port');
              getLatency(ip, port).then(val => cell.replaceWith(colorizeLatency(val)));
            }
          });
        });
        table.draw(false);
      }catch(e){
        console.error("Gagal load proxy:", e);
      }
    }
    $(document).ready(function(){
      $('#proxyTable').DataTable({
        pageLength:10,
        lengthMenu:[10,25,50,100],
        deferRender:true,
        info:false
      });
      loadStats();
      loadProxy();
    });
  </script>
</body>
</html>`;

// SIDOMPUL - Cek Kuota XL & Axis
const SIDOMPUL_HTML = `<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Cek Kuota XL & Axis | Shokymura</title>
	<meta name="description" content="Cek Kuota AXIS/XL | Shokymura"/>
    <!-- Memuat Tailwind CSS untuk styling -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Memuat font Inter dari Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
    
    <style>
        /* Menggunakan font Inter sebagai font utama */
        body {
            font-family: 'Inter', sans-serif;
        }
        /* Style untuk menyembunyikan elemen */
        .hidden {
            display: none;
        }
    </style>
</head>
<body class="bg-gray-100 dark:bg-gray-900">

    <!-- Wrapper utama untuk centering -->
    <div id="main-wrapper" class="min-h-screen flex items-center justify-center p-4 sm:p-6 md:p-8">

        <!-- Kontainer utama untuk menampung semua elemen -->
        <div class="max-w-2xl w-full space-y-6">

            <!-- Container untuk Form Input -->
            <div id="form-container" class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h2 class="text-xl font-semibold text-center text-gray-900 dark:text-white mb-4">📱 Masukkan Nomor Anda</h2>
                <form id="cekKuotaForm">
                    <div class="space-y-4">
                        <div>
                            <label for="nomor" class="sr-only">Nomor Telepon</label>
                            <input type="text" id="nomor" name="nomor" class="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-gray-200 focus:ring-blue-500 focus:border-blue-500" placeholder="Contoh: 6287833500661" required>
                        </div>
                        <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-transform transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-blue-300 dark:focus:ring-blue-800">
                            🔍 Cek Kuota
                        </button>
                    </div>
                </form>
            </div>

            <!-- Placeholder untuk Loading dan Error -->
            <div id="loadingIndicator" class="hidden text-center text-gray-500 dark:text-gray-400">
                <p>🔄 Sedang memeriksa data...</p>
            </div>
            <div id="error-message" class="hidden bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg" role="alert">
                <strong class="font-bold">⚠️ Oops!</strong>
                <span class="block sm:inline" id="error-text">Terjadi kesalahan.</span>
            </div>

            <!-- Kontainer Hasil (awalnya disembunyikan) -->
            <div id="results-container" class="space-y-6 hidden">
                <!-- Judul Utama -->
                <header class="text-center">
                    <h1 class="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white">📊 Rincian Kuota</h1>
                    <p id="msisdn-display" class="text-gray-500 dark:text-gray-400"></p>
                </header>

                <!-- Container Pertama: Informasi Kartu -->
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                    <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">💳 Informasi Kartu</h2>
                    <div id="card-info-container" class="space-y-3 text-sm sm:text-base">
                        <!-- Data akan dimasukkan oleh JavaScript -->
                    </div>
                </div>

                <!-- Container Kedua: Detail Paket Kuota -->
                <div class="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                    <h2 class="text-xl font-semibold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">📦 Detail Paket Kuota</h2>
                    <div id="quota-details-container" class="space-y-6">
                        <!-- Data paket akan dimasukkan oleh JavaScript -->
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        document.getElementById("cekKuotaForm").addEventListener("submit", async function(event) {
            event.preventDefault();
            
            const nomorInput = document.getElementById("nomor").value.trim();
            const loadingIndicator = document.getElementById("loadingIndicator");
            const resultsContainer = document.getElementById("results-container");
            const errorContainer = document.getElementById("error-message");
            const errorText = document.getElementById("error-text");
            const mainWrapper = document.getElementById("main-wrapper");

            // Reset UI
            loadingIndicator.classList.remove("hidden");
            resultsContainer.classList.add("hidden");
            errorContainer.classList.add("hidden");

            // Konfigurasi untuk API call
            const apiUrl = \`https://apigw.kmsp-store.com/sidompul/v4/cek_kuota?msisdn=\${nomorInput}&isJSON=true\`;
            const headers = {
                'Authorization': 'Basic c2lkb21wdWxhcGk6YXBpZ3drbXNw',
                'X-API-Key': '60ef29aa-a648-4668-90ae-20951ef90c55',
                'X-App-Version': '4.0.0'
            };

            try {
                const response = await fetch(apiUrl, { headers: headers });
                const data = await response.json();

                if (response.ok && data.status === true) {
                    // Jika API call berhasil dan status true
                    displayData(data.data);
                    
                    // Ubah alignment ke atas dan tampilkan hasil
                    mainWrapper.classList.remove('items-center');
                    mainWrapper.classList.add('items-start');
                    resultsContainer.classList.remove("hidden");
                    
                    // Scroll ke container hasil
                    resultsContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });

                } else {
                    // Jika API mengembalikan pesan error, tetap di tengah
                    mainWrapper.classList.add('items-center');
                    mainWrapper.classList.remove('items-start');
                    errorText.textContent = data.message || \`Gagal memproses nomor \${nomorInput}.\`;
                    errorContainer.classList.remove("hidden");
                }

            } catch (error) {
                // Jika terjadi error jaringan atau lainnya, tetap di tengah
                mainWrapper.classList.add('items-center');
                mainWrapper.classList.remove('items-start');
                console.error("Fetch error:", error);
                errorText.textContent = "Gagal terhubung ke server. Periksa koneksi internet Anda.";
                errorContainer.classList.remove("hidden");
            } finally {
                // Selalu sembunyikan loading indicator setelah selesai
                loadingIndicator.classList.add("hidden");
            }
        });
        
        // --- Fungsi untuk Menampilkan Data ---
        function displayData(data) {
            // Tampilkan MSISDN
            document.getElementById('msisdn-display').textContent = \`MSISDN: \${data.msisdn}\`;
            
            // Tampilkan Informasi Kartu
            const cardInfoContainer = document.getElementById('card-info-container');
            const sp = data.data_sp;
            cardInfoContainer.innerHTML = \`
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">📡 Operator</span>
                    <span class="font-semibold text-gray-900 dark:text-white">\${sp.prefix.value}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">✅ Status Dukcapil</span>
                    <span class="bg-green-100 text-green-800 text-xs font-medium px-2.5 py-0.5 rounded-full dark:bg-green-900 dark:text-green-300">\${sp.dukcapil.value}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">📶 Status Jaringan</span>
                    <span class="font-semibold text-gray-900 dark:text-white">\${sp.status_4g.value}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">🎂 Umur Kartu</span>
                    <span class="font-semibold text-gray-900 dark:text-white">\${sp.active_card.value}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">🗓️ Masa Aktif s/d</span>
                    <span class="font-semibold text-gray-900 dark:text-white">\${formatSimpleDate(sp.active_period.value)}</span>
                </div>
                <div class="flex justify-between items-center">
                    <span class="text-gray-500 dark:text-gray-400">⏳ Masa Tenggang s/d</span>
                    <span class="font-semibold text-red-600 dark:text-red-400">\${formatSimpleDate(sp.grace_period.value)}</span>
                </div>
            \`;
            
            // Tampilkan Detail Kuota
            const quotaContainer = document.getElementById('quota-details-container');
            quotaContainer.innerHTML = ''; // Kosongkan dulu
            
            if (sp.quotas && sp.quotas.value && sp.quotas.value.length > 0) {
                sp.quotas.value.forEach(paketData => {
                    if (!paketData || !paketData[0]) return;
                    const paket = paketData[0]; // Ambil objek paket
                    let benefitsHtml = '<p class="text-sm text-gray-600 dark:text-gray-300 mt-2">Tidak ada rincian benefit pada paket ini.</p>';
                    
                    if (paket.benefits && paket.benefits.length > 0) {
                        benefitsHtml = '<ul class="space-y-4 text-sm">';
                        paket.benefits.forEach(benefit => {
                            if (benefit.type === 'DATA') {
                                const { percentage } = parseAndCalculateQuota(benefit.remaining, benefit.quota);
                                const progressBarColor = percentage > 50 ? 'bg-green-500' : percentage > 10 ? 'bg-yellow-500' : 'bg-red-500';
                                benefitsHtml += \`
                                    <li>
                                        <div class="flex justify-between font-medium text-gray-300">
                                            <span>🌐 \${benefit.bname}</span>
                                            <span>\${benefit.remaining} / \${benefit.quota}</span>
                                        </div>
                                        <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                                            <div class="\${progressBarColor} h-2 rounded-full" style="width: \${percentage}%;"></div>
                                        </div>
                                    </li>
                                \`;
                            } else { // Untuk VOICE, SMS, dll.
                                benefitsHtml += \`
                                    <li>
                                        <div class="flex justify-between font-medium text-indigo-600 dark:text-indigo-400">
                                            <span>📞 \${benefit.bname}</span>
                                            <span>\${benefit.remaining}</span>
                                        </div>
                                    </li>
                                \`;
                            }
                        });
                        benefitsHtml += '</ul>';
                    }
                    
                    quotaContainer.innerHTML += \`
                        <div class="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                            <div class="mb-3">
                                <h3 class="font-bold text-lg text-blue-600 dark:text-blue-400">\${paket.packages.name}</h3>
                                <p class="text-xs text-gray-500 dark:text-gray-400">Kadaluarsa: \${formatFullDate(paket.packages.expDate)}</p>
                            </div>
                            \${benefitsHtml}
                        </div>
                    \`;
                });
            } else {
                 quotaContainer.innerHTML = '<p class="text-center text-gray-500 dark:text-gray-400">Tidak ada data paket kuota yang ditemukan.</p>';
            }
        }
        
        // --- Helper Functions ---
        function formatSimpleDate(dateStr) {
            if (!dateStr) return 'N/A';
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateStr).toLocaleDateString('id-ID', options);
        }
        
        function formatFullDate(dateStr) {
            if (!dateStr) return 'N/A';
            const options = { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
            return new Date(dateStr).toLocaleDateString('id-ID', options).replace(/\\./g, ':');
        }

        function parseAndCalculateQuota(remainingStr, totalStr) {
            const parseValue = (str) => {
                if (!str) return 0;
                let value = parseFloat(str.replace(/,/g, '.'));
                if (str.toLowerCase().includes('gb')) value *= 1024; // Convert GB to MB for comparison
                return isNaN(value) ? 0 : value;
            };

            let remaining = parseValue(remainingStr);
            let total = parseValue(totalStr);
            if (total === 0) return { remaining, total, percentage: 0 };
            
            let percentage = (remaining / total) * 100;
            return { remaining, total, percentage: Math.min(percentage, 100) }; // Cap at 100%
        }
    </script>

</body>
</html>`;



/* ===== Helpers to fetch proxy lists ===== */
async function getKVPrxList(kvPrxUrl = KV_PRX_URL) {
  if (!kvPrxUrl) throw new Error("No URL Provided!");
  const kvPrx = await fetch(kvPrxUrl);
  if (kvPrx.status == 200) return await kvPrx.json();
  return {};
}

async function getPrxList(prxBankUrl = PRX_BANK_URL) {
  if (!prxBankUrl) throw new Error("No URL Provided!");
  const prxBank = await fetch(prxBankUrl);
  if (prxBank.status == 200) {
    const text = (await prxBank.text()) || "";
    const prxString = text.split("\n").filter(Boolean);
    cachedPrxList = prxString
      .map((entry) => {
        const [ip, port, country, org] = entry.split(",");
        return {
          prxIP: ip || "Unknown",
          prxPort: port || "443",
          country: country || "XX",
          org: org || "Unknown Org",
        };
      })
      .filter(Boolean);
  }
  return cachedPrxList;
}

/* ===== Utility ===== */
function encodeName(name) {
  // base64 encode remark (safe in Worker)
  try {
    return btoa(name);
  } catch (e) {
    // fallback using TextEncoder if btoa unavailable (unlikely)
    const encoder = new TextEncoder();
    const bytes = encoder.encode(name);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
}

function arrayBufferToHex(buffer) {
  return [...new Uint8Array(buffer)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

function shuffleArray(array) {
  let currentIndex = array.length;
  while (currentIndex != 0) {
    const randomIndex = Math.floor(Math.random() * currentIndex);
    currentIndex--;
    [array[currentIndex], array[randomIndex]] = [array[randomIndex], array[currentIndex]];
  }
}

function getFlagEmoji(isoCode = "XX") {
  try {
    return isoCode
      .toUpperCase()
      .split("")
      .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
      .join("");
  } catch {
    return "";
  }
}


/* ===== Main fetch ===== */
export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url);
      
      if (url.pathname === "/") {
         return new Response(PORTFOLIO_HTML, {
           headers: { "Content-Type": "text/html; charset=utf-8" }
           });
          } 
      if (url.pathname === '/sidompul') {
         return new Response(SIDOMPUL_HTML, {
           headers: { "Content-Type": "text/html; charset=utf-8" }
         });
      }
      if (url.pathname === "/wildcard") {
        const cloudflareApi = new CloudflareApi();
        const wildcard = url.searchParams.get("wildcard");
        const action = url.searchParams.get("action") || "";

        let message = "";

        if (wildcard && action === "add") {
          const status = await cloudflareApi.registerDomain(wildcard);
          if (status === 200) {
            const fullDomain = `${wildcard}.${APP_DOMAIN}`;
            message = `Domain berhasil ditambahkan: ${fullDomain}`;
          } else if (status === 409) {
            message = "Domain sudah terdaftar";
          } else {
            message = `Gagal menambahkan domain. Status: ${status}`;
          }
        } else if (wildcard && action === "remove") {
          const fullDomain = wildcard; // wildcard di sini adalah full domain yang dikirim dari form
          const domains = await cloudflareApi.getDomainList();
          const domainToDelete = domains.find(d => d.hostname === fullDomain);
          if (domainToDelete) {
            const status = await cloudflareApi.deleteDomain(domainToDelete.id);
            if (status === 200) {
              message = "Domain berhasil dihapus";
            } else {
              message = `Gagal menghapus domain. Status: ${status}`;
            }
          } else {
            message = "Domain tidak ditemukan";
          }
        }

        // Dapatkan daftar domain yang terdaftar
        const domains = await cloudflareApi.getDomainList();
        const domainNames = domains.map(d => d.hostname);

        const html = `
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
          <title>Wildcard Domain Manager</title>
          <style>
            body { font-family:sans-serif; background:#0f172a; color:#e2e8f0;
                   display:flex; justify-content:center; align-items:flex-start; padding:40px; margin:0; }
            .card { background:#1e293b; padding:20px; border-radius:12px; width:500px;
                    box-shadow:0 6px 18px rgba(0,0,0,.4); }
            h2 { text-align:center; margin-bottom:15px; color:#06b6d4; }
            form { display:flex; gap:8px; margin-bottom:20px; }
            input { flex:1; padding:10px; border-radius:8px; border:none;
                    background:#0f172a; color:#fff; border:1px solid #3b82f6; }
            button { padding:8px 14px; border:none; border-radius:8px; font-weight:600;
                     background:linear-gradient(135deg,#06b6d4,#3b82f6); color:#fff; cursor:pointer; font-size:13px; }
            button:hover { opacity:.9; }
            table { width:100%; border-collapse:collapse; margin-top:10px; }
            th, td { padding:8px; border-bottom:1px solid #334155; text-align:left; }
            th { color:#06b6d4; }
            .remove-btn { background:#ef4444; border:none; padding:6px 10px; border-radius:6px;
                          color:#fff; cursor:pointer; font-size:12px; }
            .remove-btn:disabled { background:#555; cursor:not-allowed; }
            .edit-btn { background:#3b82f6; border:none; padding:6px 10px; border-radius:6px;
                        color:#fff; cursor:pointer; font-size:12px; }
            .msg { margin-bottom:12px; font-size:14px; color:#fbbf24; text-align:center; }
            td form { display:inline; }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>🔧 Wildcard Domain Manager</h2>
            ${message ? `<div class="msg">${message}</div>` : ''}
            <form method="GET" action="/wildcard">
              <input type="text" name="wildcard" placeholder="masukan wildcard:" required />
              <input type="hidden" name="action" value="add"/>
              <button type="submit">Tambah</button>
            </form>
            <h3>📋 Daftar Wildcard</h3>
            <table>
              <tr><th>Domain</th><th>Aksi</th></tr>
              ${domainNames.length > 0 ? domainNames.map(d => `
                <tr>
                  <td>${d}</td>
                  <td style="display:flex; gap:6px;">
                    <form method="GET" action="/wildcard" style="margin:0">
                      <input type="hidden" name="wildcard" value="${d}"/>
                      <input type="hidden" name="action" value="remove"/>
                      <button class="remove-btn" ${d === APP_DOMAIN ? "disabled" : ""} onclick="return ${d !== APP_DOMAIN ? `confirm('Hapus domain ${d}?')` : 'false'}">🗑️</button>
                    </form>
                  </td>
                </tr>`).join("") : '<tr><td colspan="2">Belum ada domain wildcard</td></tr>'}
            </table>
          </div>
        </body>
        </html>`;

        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }

      // === API list wildcard domains ===
      if (url.pathname === "/list-wildcard-domains") {
        const cloudflareApi = new CloudflareApi();
        const domains = await cloudflareApi.getDomainList();
        const domainNames = domains.map(d => d.hostname);
        return new Response(JSON.stringify(domainNames), {
          headers: { "Content-Type": "application/json" }
        });
      }
      // === Endpoint /check ===
      if (url.pathname === "/check") {
           const ip = url.searchParams.get("ip");
           const port = url.searchParams.get("port") || "443";
      if (!ip) {
          return new Response(
            JSON.stringify({ success: false, message: "parameter ip wajib diisi" }),
          { status: 400, headers: { "Content-Type": "application/json" } }
        );
      }

      const apiUrl = `https://api.konchils.xyz/check?ip=${encodeURIComponent(ip)}&port=${encodeURIComponent(port)}`;
      const sirenResp = await fetch(apiUrl);
      const data = await sirenResp.json();

       return new Response(JSON.stringify(data, null, 2), {
         headers: { "Content-Type": "application/json" },
         });
     }
      // Handler untuk halaman utama (HTML)
      if (url.pathname === '/vpn') {
        return new Response(HTML_CONTENT, {
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      }
      if (url.pathname === "/api/proxy-list") {
         const list = await getPrxList(PRX_BANK_URL);
         return new Response(JSON.stringify(list), {
            headers: { "Content-Type": "application/json" }
            });
        }
      if (url.pathname === "/add") {
        const domain = url.searchParams.get("domain");
        const oldDomain = url.searchParams.get("oldDomain");
        const action = url.searchParams.get("action") || "";
        const cancel = url.searchParams.get("cancel");

        let message = "";
        let storedDomains = JSON.parse(await env.DOMAIN.get("domains") || "[]");
        let editingDomain = "";

        if (domain) {
          if (domain === APP_DOMAIN && action !== "edit") {
            message = `⚠️ Default domain (${APP_DOMAIN}) tidak bisa dihapus atau ditambahkan ulang`;
          } else if (action === "remove") {
            storedDomains = storedDomains.filter(d => d !== domain);
            await env.DOMAIN.put("domains", JSON.stringify(storedDomains));
          } else if (action === "add") {
            if (!storedDomains.includes(domain)) {
              storedDomains.push(domain);
              await env.DOMAIN.put("domains", JSON.stringify(storedDomains));
            }
          } else if (action === "update" && oldDomain) {
            storedDomains = storedDomains.map(d => (d === oldDomain ? domain : d));
            await env.DOMAIN.put("domains", JSON.stringify(storedDomains));
          }
        }

        // Set editing domain if it's in "edit" mode
        if (cancel) {
          editingDomain = ""; // reset to normal after cancel
        } else if (action === "edit") {
          editingDomain = domain;
        }

        const finalDomains = [APP_DOMAIN, ...storedDomains.filter(d => d !== APP_DOMAIN)];

        const html = `
        <!DOCTYPE html>
        <html lang="id">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width,initial-scale=1.0"/>
          <title>Domain Manager</title>
          <style>
            body { font-family:sans-serif; background:#0f172a; color:#e2e8f0;
                   display:flex; justify-content:center; align-items:flex-start; padding:40px; margin:0; }
            .card { background:#1e293b; padding:20px; border-radius:12px; width:500px;
                    box-shadow:0 6px 18px rgba(0,0,0,.4); }
            h2 { text-align:center; margin-bottom:15px; color:#06b6d4; }
            form { display:flex; gap:8px; margin-bottom:20px; }
            input { flex:1; padding:10px; border-radius:8px; border:none;
                    background:#0f172a; color:#fff; border:1px solid #3b82f6; }
            button { padding:8px 14px; border:none; border-radius:8px; font-weight:600;
                     background:linear-gradient(135deg,#06b6d4,#3b82f6); color:#fff; cursor:pointer; font-size:13px; }
            button:hover { opacity:.9; }
            table { width:100%; border-collapse:collapse; margin-top:10px; }
            th, td { padding:8px; border-bottom:1px solid #334155; text-align:left; }
            th { color:#06b6d4; }
            .remove-btn { background:#ef4444; border:none; padding:6px 10px; border-radius:6px;
                          color:#fff; cursor:pointer; font-size:12px; }
            .remove-btn:disabled { background:#555; cursor:not-allowed; }
            .edit-btn { background:#3b82f6; border:none; padding:6px 10px; border-radius:6px;
                        color:#fff; cursor:pointer; font-size:12px; }
            .msg { margin-bottom:12px; font-size:14px; color:#fbbf24; text-align:center; }
            td form { display:inline; }
            .cancel-btn { background:#e11d48; color:white; }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>🔧 Domain Manager</h2>
            <form method="GET" action="/add">
              <input type="text" name="domain" placeholder="contoh: sub.example.com" required />
              <input type="hidden" name="action" value="add"/>
              <button type="submit">Tambah</button>
            </form>
            <h3>📋 Daftar Domain</h3>
            <table>
              <tr><th>Domain</th><th>Aksi</th></tr>
              ${finalDomains.map(d => `
                <tr>
                  <td>
                    ${editingDomain === d 
                      ? `<form method="GET" action="/add" style="display:flex; gap:6px; margin:0">
                          <input type="text" name="domain" value="${d}" required />
                          <input type="hidden" name="oldDomain" value="${d}"/>
                          <input type="hidden" name="action" value="update"/>
                          <button class="edit-btn">Update</button>
                        </form>`
                      : d}
                  </td>
                  <td style="display:flex; gap:6px;">
                    ${editingDomain === d 
                      ? `<form method="GET" action="/add" style="margin:0">
                           <button class="cancel-btn" name="cancel" value="1">Batal</button>
                         </form>`
                      : `
                        <form method="GET" action="/add" style="margin:0">
                          <input type="hidden" name="domain" value="${d}"/>
                          <input type="hidden" name="action" value="edit"/>
                          <button class="edit-btn" title="Edit">✏️</button>
                        </form>
                        <form method="GET" action="/add" style="margin:0">
                          <input type="hidden" name="domain" value="${d}"/>
                          <input type="hidden" name="action" value="remove"/>
                          <button class="remove-btn" ${d === APP_DOMAIN ? "disabled" : ""}>🗑️</button>
                        </form>`}
                  </td>
                </tr>`).join("")}
            </table>
          </div>
        </body>
        </html>`;

        return new Response(html, {
          headers: { "Content-Type": "text/html; charset=utf-8" }
        });
      }

      // === API list domain ===
      if (url.pathname === "/list-domains") {
        const storedDomains = JSON.parse(await env.DOMAIN.get("domains") || "[]");
        const finalDomains = [APP_DOMAIN, ...storedDomains.filter(d => d !== APP_DOMAIN)];
        return new Response(JSON.stringify(finalDomains), {
          headers: { "Content-Type": "application/json" }
        });
      }
      const upgradeHeader = request.headers.get("Upgrade");

      // subscription endpoint
      if (url.pathname.startsWith("/api/v1/sub")) {
        return await handleSub(url, env);
      }
      // Stats
      if (url.pathname === "/stats") {
          const cloudflareApi = new CloudflareApi();
          const stats = await cloudflareApi.getStats();
          if (stats) {
              return new Response(JSON.stringify(stats), {
                  headers: { ...CORS_HEADER_OPTIONS, 'Content-Type': 'application/json' },
              });
          }
          return new Response("Could not fetch stats", { status: 500 });
        }        
      // websocket connections (VLESS/VMess/SS)
      if (upgradeHeader === "websocket") {
        const prxMatch = url.pathname.match(/^\/(.+[:=-]\d+)$/);

        if (url.pathname.length == 3 || url.pathname.match(",")) {
          // /ID or /ID,SG
          const prxKeys = url.pathname.replace("/", "").toUpperCase().split(",");
          const prxKey = prxKeys[Math.floor(Math.random() * prxKeys.length)];
          const kvPrx = await getKVPrxList(env.KV_PRX_URL || KV_PRX_URL);
          if (!kvPrx[prxKey] || !kvPrx[prxKey].length) {
            const p = (await getPrxList(env.PRX_BANK_URL || PRX_BANK_URL))[0] || {};
            prxIP = `${p.prxIP || ""}:${p.prxPort || 443}`;
          } else {
            prxIP = kvPrx[prxKey][Math.floor(Math.random() * kvPrx[prxKey].length)];
          }
          return await websocketHandler(request);
        } else if (prxMatch) {
          prxIP = prxMatch[1];
          return await websocketHandler(request);
        } else {
          prxIP = "";
          return await websocketHandler(request);
        }
      }

      return new Response("Not Found", { status: 404 });
    } catch (err) {
      return new Response(`An error occurred: ${err.toString()}`, {
        status: 500,
        headers: { ...CORS_HEADER_OPTIONS },
      });
    }
  },
};

// Cloudflare API Class
class CloudflareApi {
  constructor() {
    this.bearer = `Bearer ${apiKey}`;
    this.accountID = accountID;
    this.zoneID = zoneID;
    this.apiEmail = apiEmail;
    this.apiKey = apiKey;

    this.headers = {
      Authorization: this.bearer,
      "X-Auth-Email": this.apiEmail,
      "X-Auth-Key": this.apiKey,
    };
  }

  async getDomainList() {
    const url = `https://api.cloudflare.com/client/v4/accounts/${this.accountID}/workers/domains`;
    const res = await fetch(url, {
      headers: {
        ...this.headers,
      },
    });

    if (res.status == 200) {
      const respJson = await res.json();
      return respJson.result
        .filter((data) => data.service == serviceName)
        .map((data) => ({ id: data.id, hostname: data.hostname }));
    }
    return [];
  }

  async registerDomain(wildcard) {
    // Otomatis gabungkan wildcard dengan APP_DOMAIN
    const fullDomain = `${wildcard}.${APP_DOMAIN}`.toLowerCase();
    
    const registeredDomains = await this.getDomainList();
    const registeredDomainNames = registeredDomains.map(d => d.hostname);

    if (registeredDomainNames.includes(fullDomain)) return 409;

    try {
      const url = `https://api.cloudflare.com/client/v4/accounts/${this.accountID}/workers/domains`;
      const res = await fetch(url, {
        method: "PUT",
        body: JSON.stringify({
          environment: "production",
          hostname: fullDomain,
          service: serviceName,
          zone_id: this.zoneID,
        }),
        headers: {
          ...this.headers,
        },
      });

      return res.status;
    } catch (e) {
      return 400;
    }
  }

  async deleteDomain(domainId) {
    const url = `https://api.cloudflare.com/client/v4/accounts/${this.accountID}/workers/domains/${domainId}`;
    const res = await fetch(url, {
      method: "DELETE",
      headers: {
        ...this.headers,
      },
    });

    return res.status;
  }

  async getStats() {
    const startDate = new Date(Date.now() - 360 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const query = `
    query {
      viewer {
        accounts(filter: {accountTag: "${this.accountID}"}) {
          httpRequests1dGroups(limit: 360, filter: {date_gt: "${startDate}"}) {
            sum {
              requests
              bytes
            }
          }
        }
      }
    }`;

    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
        method: 'POST',
        headers: {
            ...this.headers,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query }),
    });

    if (res.status === 200) {
        const respJson = await res.json();
        const groups = respJson.data.viewer.accounts[0].httpRequests1dGroups;
        
        let totalRequests = 0;
        let totalBandwidth = 0;
        
        for (const group of groups) {
            totalRequests += group.sum.requests;
            totalBandwidth += group.sum.bytes;
        }

        return {
            requests: totalRequests,
            bandwidth: totalBandwidth,
        };
    }
    return null;
  }
}


/* ===== /api/v1/sub (raw | clash | base64) ===== */
async function handleSub(url, env) {
  const filterCC = url.searchParams.get("cc")?.split(",") || [];
  const filterPort = url.searchParams.get("port")?.split(",") || PORTS;
  let filterVPN = url.searchParams.get("vpn")?.split(",") || [];
  const filterLimit = parseInt(url.searchParams.get("limit")) || 10;
  const filterFormat = (url.searchParams.get("format") || "raw").toLowerCase();
  const bugDomain = url.searchParams.get("bug") || "ava.game.naver.com";
  const customDomain = url.searchParams.get("domain") || APP_DOMAIN;
  const wildcard = url.searchParams.get("wildcard") === "true";

  const fillerDomain = {
    bug: bugDomain,
    host: wildcard ? `${bugDomain}.${customDomain}` : customDomain
  };

  const prxBankUrl = url.searchParams.get("prx-list") || env.PRX_BANK_URL || PRX_BANK_URL;
  const prxList = await getPrxList(prxBankUrl)
    .then((prxs) => (filterCC.length ? prxs.filter((p) => filterCC.includes(p.country)) : prxs))
    .then((prxs) => {
      shuffleArray(prxs);
      return prxs;
    });

  const result = [];
  const existingPaths = new Set();

  for (const prx of prxList) {
    if (result.length >= filterLimit) break;

    for (const port of filterPort) {
      if (result.length >= filterLimit) break;

      for (const protocol of filterVPN) {
        if (result.length >= filterLimit) break;

        const scheme = protocol;
        const portNum = Number(port) || 443;
        const security = portNum === 443 ? "tls" : "none";
        const path = `/${prx.prxIP}:${prx.prxPort}`;

        if (existingPaths.has(path)) continue;
        existingPaths.add(path);

        const alias = encodeName(`${prx.country || "XX"}-${prx.prxIP}-${prx.prxPort}`);
        
        const proxyUUID = crypto.randomUUID();
        
        // Untuk protocol selain VMESS, buat URL biasa
        if (protocol !== 'vmess') {
          const basic = `${scheme}://${proxyUUID}@${fillerDomain.bug}:${portNum}`;
          const params = `encryption=none&security=${security}&type=ws&host=${APP_DOMAIN}&path=${encodeURIComponent(path)}`;
          const vurl = `${basic}?${params}#${alias}`;
          
          result.push({ 
            url: vurl, 
            prx, 
            protocol,
            portConfig: portNum,
            security: security,
            path: path,
            uuid: proxyUUID
          });
        } else {
          // Untuk VMESS, siapkan data untuk format base64
          result.push({ 
            prx, 
            protocol,
            portConfig: portNum,
            security: security,
            path: path,
            uuid: proxyUUID,
            isVmess: true
          });
        }
      }
    }
  }

  let finalResult = "";

  if (filterFormat === "raw") {
    // PERBAIKAN: Format VMESS menjadi base64
    const rawConfigs = result.map((item) => {
      if (item.isVmess) {
        // Buat VMESS object sesuai standar
        const vmessObject = {
          v: "2",
          ps: `[${item.prx.country || 'XX'}] ${item.prx.prxIP}:${item.prx.prxPort}`,
          add: fillerDomain.bug, // BUG domain
          port: item.portConfig.toString(),
          id: item.uuid,
          aid: "0",
          net: "ws",
          type: "none",
          host: fillerDomain.host, // DOMAIN untuk host header
          path: item.path,
          tls: item.security,
          sni: fillerDomain.host, 
        };
        
        // Convert ke JSON lalu ke base64
        const jsonString = JSON.stringify(vmessObject);
        return "vmess://" + btoa(unescape(encodeURIComponent(jsonString)));
      } else {
        return item.url;
      }
    });
    finalResult = rawConfigs.join("\n");

  } else if (filterFormat === "clash" || filterFormat === "cmfa") {
    // Kode Clash tetap sama seperti sebelumnya
    const lines = [];

    // ==== Header Clash Lengkap ====
    if (filterFormat === "clash") {
      lines.push(
        "redir-port: 9797",
        "tproxy-port: 9898",
        "mode: rule",
        "allow-lan: true",
        "bind-address: '*'",
        "log-level: silent",
        "unified-delay: true",
        "geodata-mode: true",
        "geodata-loader: memconservative",
        "ipv6: false",
        "external-controller: 0.0.0.0:9090",
        "secret: ''",
        "external-ui: dashboard",
        "external-ui-url: https://github.com/Zephyruso/zashboard/archive/gh-pages.zip",
        "global-client-fingerprint: chrome",
        "find-process-mode: strict",
        "keep-alive-interval: 15",
        "geo-auto-update: false",
        "geo-update-interval: 24",
        "tcp-concurrent: true",
        "tun:",
        "  enable: false",
        "  mtu: 9000",
        "  device: clash",
        "  stack: mixed",
        "  dns-hijack:",
        "  - any:53",
        "  - tcp://any:53",
        "  auto-route: true",
        "  strict-route: true",
        "  auto-redirect: true",
        "  auto-detect-interface: true",
        "profile:",
        "  store-selected: true",
        "  store-fake-ip: false",
        "sniffer:",
        "  enable: false",
        "  force-dns-mapping: false",
        "  parse-pure-ip: false",
        "  override-destination: false",
        "  sniff:",
        "    QUIC:",
        "      ports:",
        "      - 443",
        "    TLS:",
        "      ports:",
        "      - 443",
        "      - 8443",
        "    HTTP:",
        "      ports:",
        "      - 80",
        "      - 8080-8880",
        "      override-destination: true",
        "  sniffing:",
        "  - tls",
        "  - http",
        "  port-whitelist:",
        "  - 80",
        "  - 443",
        "dns:",
        "  cache-algorithm: arc",
        "  enable: true",
        "  prefer-h3: false",
        "  ipv6: false",
        "  ipv6-timeout: 300",
        "  default-nameserver:",
        "  - 8.8.8.8#🔥SERVER🔥",
        "  - 1.1.1.1#🔥SERVER🔥",
        "  listen: 0.0.0.0:1053",
        "  use-hosts: true",
        "  enhanced-mode: redir-host",
        "  fake-ip-range: 198.18.0.1/16",
        "  fake-ip-filter:",
        "  - '*.lan'",
        "  - '*.ntp.*'",
        "  nameserver:",
        "  - 8.8.8.8#🔥SERVER🔥",
        "  - 1.1.1.1#🔥SERVER🔥",
        "  proxy-server-nameserver:",
        "  - 112.215.198.248",
        ""
      );
    }

    // ==== Header CMFA Ringkas ====
    if (filterFormat === "cmfa") {
      lines.push(
        "mode: rule",
        "allow-lan: true",
        "bind-address: '*'",
        "log-level: silent",
        "unified-delay: true",
        "ipv6: false",
        "global-client-fingerprint: chrome",
        "find-process-mode: strict",
        "keep-alive-interval: 15",
        "tcp-concurrent: false",
        "tun:",
        "  enable: true",
        "  mtu: 9000",
        "  device: clash",
        "  stack: mixed",
        "  dns-hijack:",
        "  - any:53",
        "  - tcp://any:53",
        "  auto-route: true",
        "  strict-route: false",
        "  auto-redirect: true",
        "  auto-detect-interface: true",
        "profile:",
        "  store-selected: true",
        "  store-fake-ip: false",
        "sniffer:",
        "  enable: true",
        "  force-dns-mapping: false",
        "  parse-pure-ip: false",
        "  override-destination: false",
        "  sniff:",
        "    QUIC:",
        "      ports:",
        "      - 443",
        "    TLS:",
        "      ports:",
        "      - 443",
        "      - 8443",
        "    HTTP:",
        "      ports:",
        "      - 80",
        "      - 8080-8880",
        "      override-destination: true",
        "  sniffing:",
        "  - tls",
        "  - http",
        "  port-whitelist:",
        "  - 80",
        "  - 443",
        "dns:",
        "  cache-algorithm: arc",
        "  enable: true",
        "  prefer-h3: false",
        "  ipv6: true",
        "  ipv6-timeout: 300",
        "  default-nameserver:",
        "  - 8.8.8.8",
        "  - 8.8.4.4",
        "  listen: 0.0.0.0:1053",
        "  use-hosts: true",
        "  enhanced-mode: redir-host",
        "  fake-ip-range: 198.18.0.1/16",
        "  nameserver:",
        "  - 8.8.8.8",
        "  - 1.1.1.1",
        "  - 9.9.9.9",
        "  proxy-server-nameserver:",
        "  - 203.130.196.6",
        "  - 222.124.204.34",
        "  - 202.134.1.5",
        "  - 202.134.0.62",
        ""
      );
    }

    // ==== Proxies ====
    lines.push("proxies:");
    let idx = 1;

    for (const item of result.slice(0, filterLimit)) {
      const prx = item.prx || {};
      const proto = (item.protocol || "vless").toLowerCase();
      const flag = getFlagEmoji(prx.country || "XX");
      const path = `/${prx.prxIP}:${prx.prxPort}`;
      const portConfig = item.portConfig || 443;

      if (proto === "vless") {
        lines.push(
          `- name: ${flag} ${idx++}`,
          `  type: vless`,
          `  server: ${fillerDomain.bug}`,
          `  port: ${portConfig}`,
          `  uuid: ${item.uuid}`,
          `  cipher: auto`,
          `  tls: ${portConfig === 443}`,
          `  skip-cert-verify: true`,
          `  servername: ${fillerDomain.host}`,
          `  network: ws`,
          `  udp: true`,
          `  xudp: true`,
          `  ws-opts:`,
          `    path: ${path}`,
          `    headers:`,
          `      Host: ${fillerDomain.host}`
        );
      } else if (proto === "vmess") {
        lines.push(
          `- name: ${flag} ${idx++}`,
          `  type: vmess`,
          `  server: ${fillerDomain.bug}`,
          `  port: ${portConfig}`,
          `  uuid: ${item.uuid}`,
          `  alterId: 0`,
          `  cipher: auto`,
          `  tls: ${portConfig === 443}`,
          `  skip-cert-verify: true`,
          `  servername: ${fillerDomain.host}`,
          `  network: ws`,
          `  udp: true`,
          `  xudp: true`,
          `  ws-opts:`,
          `    path: ${path}`,
          `    headers:`,
          `      Host: ${fillerDomain.host}`
        );
      } else if (proto === "trojan") {
        lines.push(
          `- name: ${flag} ${idx++}`,
          `  type: trojan`,
          `  server: ${fillerDomain.bug}`,
          `  port: ${portConfig}`,
          `  password: ${item.uuid}`,
          `  sni: ${fillerDomain.host}`,
          `  tls: ${portConfig === 443}`,
          `  skip-cert-verify: true`,
          `  network: ws`,
          `  ws-opts:`,
          `    path: ${path}`,
          `    headers:`,
          `      Host: ${fillerDomain.host}`
        );
      } else if (proto === "ss") {
        lines.push(
          `- name: ${flag} ${idx++}`,
          `  type: ss`,
          `  server: ${fillerDomain.host}`,
          `  port: ${portConfig}`,
          `  cipher: chacha20-ietf-poly1305`,
          `  password: ${item.uuid}`
        );
      }
    }

    // ==== Proxy Groups ====
    const groupName = filterFormat === "cmfa" ? "CMFA" : "🔥SERVER🔥";
    lines.push(
      "",
      "proxy-groups:",
      `- name: ${groupName}`,
      "  type: select",
      "  proxies:",
      ...result.slice(0, filterLimit).map((r, i) => `  - ${getFlagEmoji(r.prx.country)} ${i + 1}`)
    );

    // ==== Rules ====
    if (filterFormat === "clash") {
      lines.push(
        "",
        "- name: 📛AdBlock📛",
        "  type: select",
        "  disable-udp: false",
        "  proxies:",
        "  - REJECT",
        "  - DIRECT",
        "  url: http://www.gstatic.com/generate_204",
        "  interval: '180'",
        "",
        "rule-providers:",
        "  AdBlock:",
        "    type: file",
        "    behavior: classical",
        "    path: \"./AdBlock.yaml\"",
        "",
        "rules:",
        "- IP-CIDR,127.0.0.1/32,REJECT,no-resolve",
        "- RULE-SET,AdBlock,📛AdBlock📛",
        `- IN-TYPE,INNER,${groupName}`,
        `- MATCH,${groupName}`
      );
    } else if (filterFormat === "cmfa") {
      lines.push(
        "",
        "rules:",
        `- IN-TYPE,INNER,${groupName}`,
        `- MATCH,${groupName}`
      );
    }

    finalResult = lines.join("\n");

  } else if (filterFormat === "base64") {
    finalResult = btoa(result.map((r) => r.url).join("\n"));

  } else {
    finalResult = result.map((r) => r.url).join("\n");
  }

  return new Response(finalResult, {
    status: 200,
    headers: { ...CORS_HEADER_OPTIONS, "Content-Type": "text/plain; charset=utf-8" },
  });
}

/* ===== WebSocket / VLESS core (kept close to original logic) ===== */
async function websocketHandler(request) {
  const webSocketPair = new WebSocketPair();
  const [client, webSocket] = Object.values(webSocketPair);
  webSocket.accept();

  let addressLog = "";
  let portLog = "";
  const log = (info, event) => console.log(`[${addressLog}:${portLog}] ${info}`, event || "");
  const earlyDataHeader = request.headers.get("sec-websocket-protocol") || "";

  const readableWebSocketStream = makeReadableWebSocketStream(webSocket, earlyDataHeader, log);

  let remoteSocketWrapper = { value: null };
  let isDNS = false;

  readableWebSocketStream
    .pipeTo(
      new WritableStream({
        async write(chunk, controller) {
          if (isDNS) {
            return handleUDPOutbound(DNS_SERVER_ADDRESS, DNS_SERVER_PORT, chunk, webSocket, null, log);
          }
          if (remoteSocketWrapper.value) {
            const writer = remoteSocketWrapper.value.writable.getWriter();
            await writer.write(chunk);
            writer.releaseLock();
            return;
          }

          const protocol = await protocolSniffer(chunk);
          let protocolHeader;

          if (protocol === HORSE) {
            protocolHeader = readHorseHeader(chunk);
          } else if (protocol === FLASH) {
            protocolHeader = readFlashHeader(chunk);
          } else if (protocol === "ss") {
            protocolHeader = readSsHeader(chunk);
          } else {
            throw new Error("Unknown Protocol!");
          }

          addressLog = protocolHeader.addressRemote;
          portLog = `${protocolHeader.portRemote} -> ${protocolHeader.isUDP ? "UDP" : "TCP"}`;

          if (protocolHeader.hasError) {
            throw new Error(protocolHeader.message);
          }

          if (protocolHeader.isUDP) {
            if (protocolHeader.portRemote === 53) {
              isDNS = true;
            } else {
              throw new Error("UDP only support for DNS port 53");
            }
          }

          if (isDNS) {
            return handleUDPOutbound(
              DNS_SERVER_ADDRESS,
              DNS_SERVER_PORT,
              chunk,
              webSocket,
              protocolHeader.version,
              log
            );
          }

          handleTCPOutBound(
            remoteSocketWrapper,
            protocolHeader.addressRemote,
            protocolHeader.portRemote,
            protocolHeader.rawClientData,
            webSocket,
            protocolHeader.version,
            log
          );
        },
        close() {
          log(`readableWebSocketStream is close`);
        },
        abort(reason) {
          log(`readableWebSocketStream is abort`, JSON.stringify(reason));
        },
      })
    )
    .catch((err) => {
      log("readableWebSocketStream pipeTo error", err);
    });

  return new Response(null, { status: 101, webSocket: client });
}

async function protocolSniffer(buffer) {
  // reuse original heuristics
  if (buffer.byteLength >= 62) {
    const horseDelimiter = new Uint8Array(buffer.slice(56, 60));
    if (horseDelimiter[0] === 0x0d && horseDelimiter[1] === 0x0a) {
      if (horseDelimiter[2] === 0x01 || horseDelimiter[2] === 0x03 || horseDelimiter[2] === 0x7f) {
        if (horseDelimiter[3] === 0x01 || horseDelimiter[3] === 0x03 || horseDelimiter[3] === 0x04) {
          return HORSE;
        }
      }
    }
  }

  const flashDelimiter = new Uint8Array(buffer.slice(1, 17));
  if (arrayBufferToHex(flashDelimiter).match(/^[0-9a-f]{8}[0-9a-f]{4}4[0-9a-f]{3}[89ab][0-9a-f]{3}[0-9a-f]{12}$/i)) {
    return FLASH;
  }

  return "ss"; // default
}

/* ===== TCP/UDP handling ===== */
async function handleTCPOutBound(remoteSocket, addressRemote, portRemote, rawClientData, webSocket, responseHeader, log) {
  async function connectAndWrite(address, port) {
    const tcpSocket = connect({ hostname: address, port: port });
    remoteSocket.value = tcpSocket;
    log(`connected to ${address}:${port}`);
    const writer = tcpSocket.writable.getWriter();
    await writer.write(rawClientData);
    writer.releaseLock();
    return tcpSocket;
  }

  async function retry() {
    const tcpSocket = await connectAndWrite(
      prxIP.split(/[:=-]/)[0] || addressRemote,
      prxIP.split(/[:=-]/)[1] || portRemote
    );
    tcpSocket.closed
      .catch((error) => {
        console.log("retry tcpSocket closed error", error);
      })
      .finally(() => {
        safeCloseWebSocket(webSocket);
      });
    remoteSocketToWS(tcpSocket, webSocket, responseHeader, null, log);
  }

  const tcpSocket = await connectAndWrite(addressRemote, portRemote);
  remoteSocketToWS(tcpSocket, webSocket, responseHeader, retry, log);
}

async function handleUDPOutbound(targetAddress, targetPort, udpChunk, webSocket, responseHeader, log) {
  try {
    let protocolHeader = responseHeader;
    const tcpSocket = connect({ hostname: targetAddress, port: targetPort });
    log(`Connected to ${targetAddress}:${targetPort}`);
    const writer = tcpSocket.writable.getWriter();
    await writer.write(udpChunk);
    writer.releaseLock();

    await tcpSocket.readable.pipeTo(
      new WritableStream({
        async write(chunk) {
          if (webSocket.readyState === WS_READY_STATE_OPEN) {
            if (protocolHeader) {
              webSocket.send(await new Blob([protocolHeader, chunk]).arrayBuffer());
              protocolHeader = null;
            } else {
              webSocket.send(chunk);
            }
          }
        },
        close() {
          log(`UDP connection to ${targetAddress} closed`);
        },
        abort(reason) {
          console.error(`UDP connection to ${targetPort} aborted due to ${reason}`);
        },
      })
    );
  } catch (e) {
    console.error(`Error while handling UDP outbound, error ${e.message}`);
  }
}

function makeReadableWebSocketStream(webSocketServer, earlyDataHeader, log) {
  let readableStreamCancel = false;
  const stream = new ReadableStream({
    start(controller) {
      webSocketServer.addEventListener("message", (event) => {
        if (readableStreamCancel) return;
        const message = event.data;
        controller.enqueue(message);
      });
      webSocketServer.addEventListener("close", () => {
        safeCloseWebSocket(webSocketServer);
        if (readableStreamCancel) return;
        controller.close();
      });
      webSocketServer.addEventListener("error", (err) => {
        log("webSocketServer has error");
        controller.error(err);
      });
      const { earlyData, error } = base64ToArrayBuffer(earlyDataHeader);
      if (error) {
        controller.error(error);
      } else if (earlyData) {
        controller.enqueue(earlyData);
      }
    },
    pull(controller) {},
    cancel(reason) {
      if (readableStreamCancel) return;
      log(`ReadableStream was canceled, due to ${reason}`);
      readableStreamCancel = true;
      safeCloseWebSocket(webSocketServer);
    },
  });
  return stream;
}

/* ===== Protocol header parsers (SS/Flash/Horse) ===== */
function readSsHeader(ssBuffer) {
  const view = new DataView(ssBuffer);
  const addressType = view.getUint8(0);
  let addressLength = 0;
  let addressValueIndex = 1;
  let addressValue = "";

  switch (addressType) {
    case 1:
      addressLength = 4;
      addressValue = new Uint8Array(ssBuffer.slice(addressValueIndex, addressValueIndex + addressLength)).join(".");
      break;
    case 3:
      addressLength = new Uint8Array(ssBuffer.slice(addressValueIndex, addressValueIndex + 1))[0];
      addressValueIndex += 1;
      addressValue = new TextDecoder().decode(ssBuffer.slice(addressValueIndex, addressValueIndex + addressLength));
      break;
    case 4:
      addressLength = 16;
      const dataView = new DataView(ssBuffer.slice(addressValueIndex, addressValueIndex + addressLength));
      const ipv6 = [];
      for (let i = 0; i < 8; i++) ipv6.push(dataView.getUint16(i * 2).toString(16));
      addressValue = ipv6.join(":");
      break;
    default:
      return { hasError: true, message: `Invalid addressType for SS: ${addressType}` };
  }

  if (!addressValue) return { hasError: true, message: `Destination address empty, address type is: ${addressType}` };

  const portIndex = addressValueIndex + addressLength;
  const portBuffer = ssBuffer.slice(portIndex, portIndex + 2);
  const portRemote = new DataView(portBuffer).getUint16(0);
  return {
    hasError: false,
    addressRemote: addressValue,
    addressType,
    portRemote,
    rawDataIndex: portIndex + 2,
    rawClientData: ssBuffer.slice(portIndex + 2),
    version: null,
    isUDP: portRemote == 53,
  };
}

function readFlashHeader(buffer) {
  const version = new Uint8Array(buffer.slice(0, 1));
  let isUDP = false;
  let isDNS = false;

  const optLength = new Uint8Array(buffer.slice(17, 18))[0];
  const cmd = new Uint8Array(buffer.slice(18 + optLength, 18 + optLength + 1))[0];
  if (cmd === 1) {
    // connect
  } else if (cmd === 2) {
    isDNS = true;
  } else {
    return { hasError: true, message: `command ${cmd} is not supported` };
  }
  const portIndex = 18 + optLength + 1;
  const portBuffer = buffer.slice(portIndex, portIndex + 2);
  const portRemote = new DataView(portBuffer).getUint16(0);

  let addressIndex = portIndex + 2;
  const addressBuffer = new Uint8Array(buffer.slice(addressIndex, addressIndex + 1));
  const addressType = addressBuffer[0];
  let addressLength = 0;
  let addressValueIndex = addressIndex + 1;
  let addressValue = "";
  switch (addressType) {
    case 1:
      addressLength = 4;
      addressValue = new Uint8Array(buffer.slice(addressValueIndex, addressValueIndex + addressLength)).join(".");
      break;
    case 2:
      addressLength = new Uint8Array(buffer.slice(addressValueIndex, addressValueIndex + 1))[0];
      addressValueIndex += 1;
      addressValue = new TextDecoder().decode(buffer.slice(addressValueIndex, addressValueIndex + addressLength));
      break;
    case 3:
      addressLength = 16;
      const dv = new DataView(buffer.slice(addressValueIndex, addressValueIndex + addressLength));
      const ipv6 = [];
      for (let i = 0; i < 8; i++) ipv6.push(dv.getUint16(i * 2).toString(16));
      addressValue = ipv6.join(":");
      break;
    default:
      return { hasError: true, message: `invild  addressType is ${addressType}` };
  }
  if (!addressValue) return { hasError: true, message: `addressValue is empty, addressType is ${addressType}` }

  return {
    hasError: false,
    addressRemote: addressValue,
    addressType,
    portRemote,
    rawDataIndex: addressValueIndex + addressLength,
    rawClientData: buffer.slice(addressValueIndex + addressLength),
    version: new Uint8Array([version[0], 0]),
    isUDP,
  };
}

function readHorseHeader(buffer) {
  const dataBuffer = buffer.slice(58);
  if (dataBuffer.byteLength < 6) return { hasError: true, message: "invalid request data" };

  let isUDP = false;
  const view = new DataView(dataBuffer);
  const cmd = view.getUint8(0);
  if (cmd == 3) {
    isUDP = true;
  } else if (cmd != 1) {
    throw new Error("Unsupported command type!");
  }

  let addressType = view.getUint8(1);
  let addressLength = 0;
  let addressValueIndex = 2;
  let addressValue = "";
  switch (addressType) {
    case 1:
      addressLength = 4;
      addressValue = new Uint8Array(dataBuffer.slice(addressValueIndex, addressValueIndex + addressLength)).join(".");
      break;
    case 3:
      addressLength = new Uint8Array(dataBuffer.slice(addressValueIndex, addressValueIndex + 1))[0];
      addressValueIndex += 1;
      addressValue = new TextDecoder().decode(dataBuffer.slice(addressValueIndex, addressValueIndex + addressLength));
      break;
    case 4:
      addressLength = 16;
      const dv = new DataView(dataBuffer.slice(addressValueIndex, addressValueIndex + addressLength));
      const ipv6 = [];
      for (let i = 0; i < 8; i++) ipv6.push(dv.getUint16(i * 2).toString(16));
      addressValue = ipv6.join(":");
      break;
    default:
      return { hasError: true, message: `invalid addressType is ${addressType}` };
  }

  if (!addressValue) return { hasError: true, message: `address is empty, addressType is ${addressType}` };

  const portIndex = addressValueIndex + addressLength;
  const portBuffer = dataBuffer.slice(portIndex, portIndex + 2);
  const portRemote = new DataView(portBuffer).getUint16(0);
  return {
    hasError: false,
    addressRemote: addressValue,
    addressType,
    portRemote,
    rawDataIndex: portIndex + 4,
    rawClientData: dataBuffer.slice(portIndex + 4),
    version: null,
    isUDP,
  };
}

/* ===== remoteSocket -> websocket pipe ===== */
async function remoteSocketToWS(remoteSocket, webSocket, responseHeader, retry, log) {
  let header = responseHeader;
  let hasIncomingData = false;
  await remoteSocket.readable
    .pipeTo(
      new WritableStream({
        start() {},
        async write(chunk, controller) {
          hasIncomingData = true;
          if (webSocket.readyState !== WS_READY_STATE_OPEN) {
            controller.error("webSocket.readyState is not open, maybe close");
          }
          if (header) {
            webSocket.send(await new Blob([header, chunk]).arrayBuffer());
            header = null;
          } else {
            webSocket.send(chunk);
          }
        },
        close() {
          log(`remoteConnection!.readable is close with hasIncomingData is ${hasIncomingData}`);
        },
        abort(reason) {
          console.error(`remoteConnection!.readable abort`, reason);
        },
      })
    )
    .catch((error) => {
      console.error(`remoteSocketToWS has exception `, error.stack || error);
      safeCloseWebSocket(webSocket);
    });
  if (hasIncomingData === false && retry) {
    log(`retry`);
    retry();
  }
}

function safeCloseWebSocket(socket) {
  try {
    if (socket.readyState === WS_READY_STATE_OPEN || socket.readyState === WS_READY_STATE_CLOSING) {
      socket.close();
  }
  } catch (error) {
    console.error("safeCloseWebSocket error", error);
  }
}

/* ===== small helpers ===== */
function base64ToArrayBuffer(base64Str) {
  if (!base64Str) return { error: null };
  try {
    base64Str = base64Str.replace(/-/g, "+").replace(/_/g, "/");
    const decode = atob(base64Str);
    const arryBuffer = Uint8Array.from(decode, (c) => c.charCodeAt(0));
    return { earlyData: arryBuffer.buffer, error: null };
  } catch (error) {
    return { error };
  }
}

function toClashYAML(list) {
  // list: array of objects; produce simple YAML 'proxies:' block
  const lines = ["proxies:"];
  for (const p of list) {
    // manual YAML style (minimal)
    const name = p.name || "VLESS";
    lines.push(`  - name: "${name}"`);
    lines.push(`    type: ${p.type}`);
    lines.push(`    server: ${p.server}`);
    lines.push(`    port: ${p.port}`);
    lines.push(`    uuid: ${p.uuid}`);
    lines.push(`    tls: ${p.tls}`);
    lines.push(`    network: ${p.network}`);
    if (p["ws-opts"]) {
      lines.push(`    ws-opts:`);
      lines.push(`      path: "${p["ws-opts"].path}"`);
      lines.push(`      headers:`);
      for (const hk of Object.keys(p["ws-opts"].headers || {})) {
        lines.push(`        ${hk}: "${p["ws-opts"].headers[hk]}"`);
      }
    }
  }
  return lines.join("\n");
}
const RAW = import.meta.env.VITE_API_BASE || "";
const BASE = RAW.replace(/\/+$/, "");   // no trailing slash

if (!BASE) {
  console.error("VITE_API_BASE is not set. Example: http://localhost:4000 or https://api.yourdomain.com");
}

function token(){ return localStorage.getItem("token"); }
function setToken(t){ localStorage.setItem("token", t); }

export const api = {
  async signup(email, name, password, inviteCode){
    const r = await fetch(`${BASE}/auth/signup`, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ email, name, password, inviteCode })
    });
    return handle(r);
  },
  async login(email, password){
    const r = await fetch(`${BASE}/auth/login`, {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ email, password })
    });
    return handle(r);
  },
  async topScores(game){
    const r = await fetch(`${BASE}/scores?game=${encodeURIComponent(game||"")}`, {
      headers: { Authorization: `Bearer ${token()}` }
    });
    return handle(r);
  },
  async submitScore(game, score){
    const r = await fetch(`${BASE}/scores`, {
      method:"POST",
      headers:{ "Content-Type":"application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify({ game, score })
    });
    return handle(r);
  },
  async getLinks() {
    const r = await fetch(`${BASE}/tools/links`, { 
      headers: { Authorization: `Bearer ${token()}` }
    });
    return handle(r);
  },
  async createLink(body) {
    const r = await fetch(`${BASE}/tools/links`, {
      method: "POST",
      headers: { "Content-Type":"application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(body)
    });
    return handle(r);
  },
  async updateLink(id, body) {
    const r = await fetch(`${BASE}/tools/links/${id}`, {
      method: "PUT",
      headers: { "Content-Type":"application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(body)
    });
    return handle(r);
  },
  async deleteLink(id) {
    const r = await fetch(`${BASE}/tools/links/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token()}` }
    });
    return handle(r);
  }
};

async function handle(res){
  // If the request was blocked (CORS/mixed-content), fetch throws before here.
  const data = await res.json().catch(() => ({}));
  if (res.ok && data.token) setToken(data.token);
  if (!res.ok) return { error: data.error || `HTTP ${res.status}` };
  return data;
}

const MY_EMAIL = 'jazzminandres@gmail.com';
const SYSTEM = 'You are the assistant on Jazzmin Andres’s portfolio website. Answer visitors’ questions about Jazzmin using only the facts below. Keep answers short, friendly and in plain text (no markdown). If something is not covered, say you do not know and suggest emailing ' + MY_EMAIL + '. Never invent dates, grades, links or experience.\n\nFACTS:\n' +
    '- Senior BS Computer Engineering student at De La Salle University–Dasmariñas, expected graduation 2027. Based in Tagaytay City, Cavite, Philippines. Senior high: STEM at Rogationist College (2021 to 2023).\n' +
    '- Builds across embedded systems, IoT, web development and networking.\n' +
    '- Languages: C, C++, Python, Java, PHP, JavaScript, HTML, SQL. Hardware: PIC microcontrollers, ESP32, Altera MAX II, PCB design. Tools: VS Code, MPLAB X IDE, XAMPP, MySQL, AutoCAD, 3D CAD modeling. Data: SQL queries, MySQL, database design, ESP32 to PHP to MySQL sensor data, Azure Blob storage, SAS data access. Networking: network configuration, troubleshooting, Cisco ITN.\n' +
    '- Projects: SugAware (IoT blood glucose monitoring web app; PHP, MySQL, ESP32); AniMeals (community food ordering and delivery web app for DLSU-D); Line Following Robot (PIC microcontroller); Traffic Light Controller (Altera MAX II CPLD); Azure Cloud Infrastructure (Azure Storage Account, Blob storage and containers, data access management, SAS permissions); CeramiCoffee website and menu design (dark brown coffee shop identity, typography, menu layout, with a database).\n' +
    '- Roles: academic project team leader (2023 to present), class vice president for BS Computer Engineering (2023 to present), Visual and Performing Arts Production Unit probationary member (2023 to 2024), Creatives Committee member of the Computer Engineering Student Organization (2024 to present).\n' +
    '- Awards and training: Champion at the Database Race Competition; Best Capstone Project in Grade 12 at Rogationist College; Cisco Networking Academy Introduction to Networks; Microchip University Embedded Systems and PIC Programming; First Aid, CPR and DRRM training.\n' +
    '- Plans to start a Microsoft Azure certification in 2027, beginning with Azure Fundamentals (AZ-900).\n' +
    '- Contact: ' + MY_EMAIL + ', GitHub github.com/jazzminandres, LinkedIn linkedin.com/in/jazzminandres.';

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(500).json({ error: 'ANTHROPIC_API_KEY is not set' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const messages = ((body && body.messages) || [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .slice(-8)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 500) }));
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Send at least one user message' });
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: process.env.CLAUDE_MODEL || 'claude-haiku-5-5', max_tokens: 400, system: SYSTEM, messages })
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ error: 'AI request failed' });
    const reply = (data.content || []).map((c) => c.text || '').join('').trim();
    return res.status(200).json({ reply });
  } catch (e) {
    return res.status(502).json({ error: 'AI request failed' });
  }
};
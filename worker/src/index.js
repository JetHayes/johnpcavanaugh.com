// Receives the booking form and emails it to John. Stores and logs nothing.
const SITES = ['https://johnpcavanaugh.com', 'https://www.johnpcavanaugh.com'];
const TALKS = {
  privacy: 'Has AI killed privacy?',
  question: 'The $13.8 million question',
  brakes: 'The innovation is the brakes',
  lifecycle: 'The surveillance capital lifecycle',
  harms: 'Global AI harms',
  custom: 'Their own topic (see below)',
};

const line = (v, max) => String(v ?? '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
const dollars = (n) => (typeof n === 'number' && Number.isFinite(n) && n >= 0 ? '$' + n.toLocaleString('en-US') : null);

export function budget(d) {
  if (d.unset === true) return 'Not set yet';
  const low = dollars(d.low), high = dollars(d.high);
  if (low && high) return `${low} to ${high}`;
  if (low) return `From ${low}`;
  if (high) return `Up to ${high}`;
  return null;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    const allowed = SITES.includes(origin);
    const headers = allowed ? {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      Vary: 'Origin',
    } : {};
    const reply = (status) => new Response(null, { status, headers });

    if (new URL(request.url).pathname !== '/book') return reply(404);
    if (!allowed) return reply(403);
    if (request.method === 'OPTIONS') return reply(204);
    if (request.method !== 'POST') return reply(405);

    const { success } = await env.LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'unknown' });
    if (!success) return reply(429);

    const raw = await request.text();
    if (raw.length > 12000) return reply(413);
    let d;
    try { d = JSON.parse(raw); } catch { return reply(400); }
    if (!d || typeof d !== 'object') return reply(400);
    if (d.website) return reply(204); // hidden field that only bots fill in

    const name = line(d.name, 120), email = line(d.email, 200), org = line(d.org, 200), range = budget(d);
    if (!name || !org || !range || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return reply(422);

    const talk = Object.hasOwn(TALKS, d.talk) ? TALKS[d.talk] : 'Not sure yet';
    const text = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Organization: ${org}`,
      `Talk: ${talk}`,
      `Budget: ${range}`,
      `When: ${line(d.when, 120) || 'Not given'}`,
      `Where: ${line(d.where, 200) || 'Not given'}`,
      `Audience size: ${line(d.size, 60) || 'Not given'}`,
      '',
      String(d.about ?? '').trim().slice(0, 3000) || 'No extra details.',
    ].join('\n');

    try {
      await env.EMAIL.send({ from: env.FROM, to: env.TO, replyTo: email, subject: `Speaking request: ${org}`, text });
    } catch {
      return reply(502);
    }
    return reply(204);
  },
};

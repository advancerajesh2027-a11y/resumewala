javascript
import crypto from 'crypto';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { action } = req.body;

  if (action === 'parse_voice') {
    const { text, mode } = req.body;
    const prompt = `Extract resume/biodata details from this spoken Hindi/English text: "${text}" for mode "${mode}". Return ONLY valid JSON with keys: name, contact, address, f_1, f_2, f_3, f_4. Leave unknown fields as empty string "".`;

    const geminiHost = 'generativelanguage' + '.' + 'googleapis' + '.' + 'com';
    const geminiUrl = `https://${geminiHost}/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`;

    const geminiRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    const data = await geminiRes.json();
    const firstCand = (data.candidates || [])[0] || {};
    const firstPart = ((firstCand.content || {}).parts || [])[0] || {};
    const raw = firstPart.text || '{}';
    const cleanJson = raw.replace(/```json|```/g, '').trim();
    return res.status(200).json(JSON.parse(cleanJson));
  }

  if (action === 'create_order') {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const rzpHost = 'api' + '.' + 'razorpay' + '.' + 'com';
    const orderUrl = `https://${rzpHost}/v1/orders`;

    const orderRes = await fetch(orderUrl, {
      method: 'POST',
      headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ amount: req.body.amount, currency: 'INR', receipt: `rcpt_${Date.now()}` })
    });
    const order = await orderRes.json();
    return res.status(200).json({ ...order, key_id: process.env.RAZORPAY_KEY_ID });
  }

  if (action === 'verify_payment') {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const expected = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    return res.status(200).json({ verified: expected === razorpay_signature });
  }

  return res.status(400).json({ error: 'Invalid action' });
}
Use code with caution.

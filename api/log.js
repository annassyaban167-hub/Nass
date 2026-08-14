const fetch = require('node-fetch');

// Env vars dari Vercel dashboard
const UPSTASH_URL = process.env.UPSTASH_REDIS_URL;
const UPSTASH_TOKEN = process.env.UPSTASH_REDIS_TOKEN;

module.exports = async (req, res) => {
    // Enable CORS biar bisa diakses dari mana aja
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    // Handle preflight request
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }

    // Cuma terima POST
    if (req.method !== 'POST') {
        res.status(405).json({ status: 'method not allowed' });
        return;
    }

    try {
        const payload = {
            ...req.body,
            receivedAt: new Date().toISOString()
        };

        // Push ke Upstash Redis (list 'logs')
        const response = await fetch(
            `${UPSTASH_URL}/lpush/logs/${encodeURIComponent(JSON.stringify(payload))}`,
            {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${UPSTASH_TOKEN}`
                }
            }
        );

        if (!response.ok) {
            throw new Error(`Upstash responded with ${response.status}`);
        }

        res.status(200).json({ status: 'received' });
    } catch (error) {
        res.status(500).json({ status: 'error', error: error.message });
    }
};

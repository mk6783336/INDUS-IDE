// Simple in-memory rate limiter — per IP
const requests = new Map();

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100;     // per window

function rateLimiter(req, res, next) {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    if (!requests.has(ip)) {
        requests.set(ip, []);
    }

    const timestamps = requests.get(ip).filter(t => now - t < WINDOW_MS);
    timestamps.push(now);
    requests.set(ip, timestamps);

    if (timestamps.length > MAX_REQUESTS) {
        return res.status(429).json({
            error: 'Too many requests. Please wait a moment.',
            retryAfter: Math.ceil(WINDOW_MS / 1000),
        });
    }

    // Set rate limit headers
    res.setHeader('X-RateLimit-Limit', MAX_REQUESTS);
    res.setHeader('X-RateLimit-Remaining', Math.max(0, MAX_REQUESTS - timestamps.length));

    next();
}

// Cleanup old entries every 5 minutes
setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of requests.entries()) {
        const recent = timestamps.filter(t => now - t < WINDOW_MS);
        if (recent.length === 0) {
            requests.delete(ip);
        } else {
            requests.set(ip, recent);
        }
    }
}, 5 * 60 * 1000);

module.exports = { rateLimiter };

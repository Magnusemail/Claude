/**
 * Simple development server for Captive Portal QA Tool
 * Run with: node server.js
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
    // Log request
    console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);

    // Handle CORS for API testing
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Mock captive portal detection endpoint
    if (req.url === '/hotspot-detect.html') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end('<HTML><HEAD><TITLE>Success</TITLE></HEAD><BODY>Success</BODY></HTML>');
        return;
    }

    // Mock connectivity check endpoint (returns 204)
    if (req.url === '/generate_204') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Mock Microsoft connect test
    if (req.url === '/connecttest.txt') {
        res.writeHead(200, { 'Content-Type': 'text/plain' });
        res.end('Microsoft Connect Test');
        return;
    }

    // API endpoint to simulate captive portal interception
    if (req.url === '/api/intercept') {
        // Simulate captive portal redirect
        res.writeHead(302, {
            'Location': '/portal',
            'Content-Type': 'text/html'
        });
        res.end('<html><body>Redirecting to portal...</body></html>');
        return;
    }

    // Simulated portal page
    if (req.url === '/portal') {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>Captive Portal - Login Required</title>
                <style>
                    body { font-family: Arial, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f0f0f0; }
                    .portal { background: white; padding: 40px; border-radius: 10px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); text-align: center; }
                    h1 { color: #333; }
                    input { width: 100%; padding: 10px; margin: 10px 0; border: 1px solid #ddd; border-radius: 5px; }
                    button { width: 100%; padding: 12px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; }
                    button:hover { background: #0056b3; }
                </style>
            </head>
            <body>
                <div class="portal">
                    <h1>🔐 WiFi Login</h1>
                    <p>Please sign in to access the internet</p>
                    <form action="/api/auth" method="POST">
                        <input type="text" name="username" placeholder="Username" required>
                        <input type="password" name="password" placeholder="Password" required>
                        <button type="submit">Connect</button>
                    </form>
                </div>
            </body>
            </html>
        `);
        return;
    }

    // API auth endpoint
    if (req.url === '/api/auth' && req.method === 'POST') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Authenticated successfully' }));
        return;
    }

    // API status endpoint
    if (req.url === '/api/status') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            online: true,
            captivePortal: false,
            timestamp: new Date().toISOString()
        }));
        return;
    }

    // Serve static files
    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = path.join(__dirname, filePath);

    const ext = path.extname(filePath);
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (err, content) => {
        if (err) {
            if (err.code === 'ENOENT') {
                res.writeHead(404, { 'Content-Type': 'text/html' });
                res.end('<h1>404 - File Not Found</h1>');
            } else {
                res.writeHead(500);
                res.end(`Server Error: ${err.code}`);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`
╔═══════════════════════════════════════════════════════════╗
║         Captive Portal QA Tool - Development Server       ║
╠═══════════════════════════════════════════════════════════╣
║                                                           ║
║  Server running at: http://localhost:${PORT}                 ║
║                                                           ║
║  Available endpoints:                                     ║
║  - /                    Main QA Tool                      ║
║  - /hotspot-detect.html Apple detection endpoint          ║
║  - /generate_204        Google/Android detection          ║
║  - /connecttest.txt     Microsoft detection               ║
║  - /portal              Mock captive portal               ║
║  - /api/intercept       Simulates portal redirect         ║
║  - /api/status          Returns connection status         ║
║                                                           ║
║  Press Ctrl+C to stop                                     ║
╚═══════════════════════════════════════════════════════════╝
    `);
});

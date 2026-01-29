/**
 * Captive Portal QA Tool
 * A comprehensive tool for testing hotspot captive portal behavior
 */

// Test endpoints for captive portal detection
const DETECTION_ENDPOINTS = {
    apple: {
        url: 'https://captive.apple.com/hotspot-detect.html',
        expected: 'Success'
    },
    google: {
        url: 'https://connectivitycheck.gstatic.com/generate_204',
        expectedStatus: 204
    },
    microsoft: {
        url: 'https://www.msftconnecttest.com/connecttest.txt',
        expected: 'Microsoft Connect Test'
    },
    firefox: {
        url: 'https://detectportal.firefox.com/success.txt',
        expected: 'success'
    },
    android: {
        url: 'https://clients3.google.com/generate_204',
        expectedStatus: 204
    }
};

// Portal templates
const PORTAL_TEMPLATES = {
    basic: {
        title: 'WiFi Login',
        icon: '🔐',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">🔐</div>
                <h2 class="portal-title">Welcome to Free WiFi</h2>
                <p class="portal-subtitle">Please sign in to access the internet</p>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'basic')">
                    <input type="text" class="portal-input" placeholder="Username" required>
                    <input type="password" class="portal-input" placeholder="Password" required>
                    <button type="submit" class="portal-btn">Connect</button>
                </form>
            </div>
        `
    },
    terms: {
        title: 'Terms & Conditions',
        icon: '📋',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">📋</div>
                <h2 class="portal-title">Terms of Service</h2>
                <p class="portal-subtitle">Please accept our terms to continue</p>
                <div class="portal-terms">
                    <strong>TERMS AND CONDITIONS OF USE</strong><br><br>
                    By accessing this WiFi network, you agree to the following terms:<br><br>
                    1. This network is provided for lawful purposes only.<br>
                    2. We reserve the right to monitor network traffic.<br>
                    3. No warranty is provided for service availability.<br>
                    4. Bandwidth may be limited during peak hours.<br>
                    5. Session duration is limited to 2 hours.<br>
                    6. You must not use this network for illegal activities.<br>
                    7. We are not responsible for any data loss or security breaches.<br>
                    8. By continuing, you acknowledge that you have read and agree to these terms.
                </div>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'terms')">
                    <label class="portal-checkbox">
                        <input type="checkbox" required>
                        <span>I have read and agree to the Terms of Service</span>
                    </label>
                    <button type="submit" class="portal-btn">Accept & Connect</button>
                </form>
            </div>
        `
    },
    email: {
        title: 'Email Capture',
        icon: '✉️',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">✉️</div>
                <h2 class="portal-title">Get Connected</h2>
                <p class="portal-subtitle">Enter your email to access free WiFi</p>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'email')">
                    <input type="text" class="portal-input" placeholder="Full Name" required>
                    <input type="email" class="portal-input" placeholder="Email Address" required>
                    <label class="portal-checkbox">
                        <input type="checkbox">
                        <span>Sign me up for special offers and promotions</span>
                    </label>
                    <button type="submit" class="portal-btn">Get Online</button>
                </form>
            </div>
        `
    },
    social: {
        title: 'Social Login',
        icon: '👥',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">👥</div>
                <h2 class="portal-title">Connect with Social</h2>
                <p class="portal-subtitle">Sign in with your social account to get online</p>
                <div class="portal-social">
                    <button type="button" class="social-btn google" onclick="handleSocialLogin('google')">
                        <span>G</span> Continue with Google
                    </button>
                    <button type="button" class="social-btn facebook" onclick="handleSocialLogin('facebook')">
                        <span>f</span> Continue with Facebook
                    </button>
                    <button type="button" class="social-btn twitter" onclick="handleSocialLogin('twitter')">
                        <span>X</span> Continue with X
                    </button>
                </div>
                <p style="margin-top: 20px; color: var(--text-muted); font-size: 0.85rem;">
                    Or continue as guest
                </p>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'social')" style="margin-top: 10px;">
                    <input type="email" class="portal-input" placeholder="Email Address" required>
                    <button type="submit" class="portal-btn" style="background: var(--text-muted);">Continue as Guest</button>
                </form>
            </div>
        `
    },
    timeout: {
        title: 'Session Timeout',
        icon: '⏱️',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">⏱️</div>
                <h2 class="portal-title">Session Expiring</h2>
                <p class="portal-subtitle">Your session will expire in</p>
                <div class="portal-timer" id="session-timer">30</div>
                <p class="portal-subtitle">Click below to extend your session</p>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'timeout')">
                    <button type="submit" class="portal-btn">Extend Session</button>
                </form>
            </div>
        `
    },
    bandwidth: {
        title: 'Bandwidth Limit',
        icon: '📊',
        content: `
            <div class="portal-container">
                <button class="portal-close" onclick="closePortal()">&times;</button>
                <div class="portal-logo">📊</div>
                <h2 class="portal-title">Data Usage</h2>
                <p class="portal-subtitle">You've used most of your free data allowance</p>
                <div class="portal-usage">
                    <span>Used: 475 MB</span>
                    <span>Limit: 500 MB</span>
                </div>
                <div class="portal-progress">
                    <div class="portal-progress-bar" style="width: 95%"></div>
                </div>
                <p style="color: var(--warning-color); font-size: 0.9rem; margin-bottom: 20px;">
                    ⚠️ 25 MB remaining
                </p>
                <form class="portal-form" onsubmit="handlePortalSubmit(event, 'bandwidth')">
                    <button type="submit" class="portal-btn">Continue with Limited Speed</button>
                    <button type="button" class="portal-btn" style="background: var(--success-color); margin-top: 8px;" onclick="showUpgrade()">
                        Upgrade for Unlimited Data
                    </button>
                </form>
            </div>
        `
    }
};

// Logger
class Logger {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.entries = [];
    }

    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString();
        const entry = document.createElement('div');
        entry.className = `log-entry ${type}`;
        entry.innerHTML = `<span class="timestamp">[${timestamp}]</span>${message}`;
        this.container.appendChild(entry);
        this.container.scrollTop = this.container.scrollHeight;
        this.entries.push({ timestamp, message, type });
    }

    info(message) { this.log(message, 'info'); }
    success(message) { this.log(message, 'success'); }
    warning(message) { this.log(message, 'warning'); }
    error(message) { this.log(message, 'error'); }

    clear() {
        this.container.innerHTML = '';
        this.entries = [];
        this.info('Log cleared');
    }

    export() {
        const content = this.entries.map(e => `[${e.timestamp}] [${e.type.toUpperCase()}] ${e.message}`).join('\n');
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `captive-portal-qa-log-${new Date().toISOString().slice(0, 10)}.txt`;
        a.click();
        URL.revokeObjectURL(url);
    }
}

// Initialize logger
const logger = new Logger('test-log');

// Utility functions
async function fetchWithTimeout(url, options = {}, timeout = 10000) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
        const start = performance.now();
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
            mode: 'no-cors' // Required for cross-origin requests
        });
        const end = performance.now();
        clearTimeout(timeoutId);
        return { response, time: Math.round(end - start) };
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

// Update status item
function updateStatusItem(id, status, value) {
    const item = document.getElementById(id);
    if (!item) return;

    item.className = `status-item ${status}`;
    item.querySelector('.status-value').textContent = value;
}

// Check internet connectivity
async function checkInternetConnectivity() {
    updateStatusItem('internet-status', 'checking', 'Checking...');

    try {
        // Try to fetch a known endpoint
        const result = await fetchWithTimeout('https://www.google.com/favicon.ico', {}, 5000);
        updateStatusItem('internet-status', 'success', `Connected (${result.time}ms)`);
        logger.success(`Internet connectivity: OK (${result.time}ms)`);
        return true;
    } catch (error) {
        // Check if we're online according to the browser
        if (navigator.onLine) {
            updateStatusItem('internet-status', 'warning', 'Limited');
            logger.warning('Internet connectivity: Limited (requests blocked)');
        } else {
            updateStatusItem('internet-status', 'error', 'Offline');
            logger.error('Internet connectivity: Offline');
        }
        return false;
    }
}

// Check for captive portal
async function checkCaptivePortal() {
    updateStatusItem('captive-status', 'checking', 'Detecting...');

    try {
        const result = await fetchWithTimeout('https://captive.apple.com/hotspot-detect.html', {}, 5000);
        // In no-cors mode, we can't read the response, but a successful fetch suggests connectivity
        updateStatusItem('captive-status', 'success', 'No Portal');
        logger.success('Captive portal check: No portal detected');
        return false;
    } catch (error) {
        updateStatusItem('captive-status', 'warning', 'Possible Portal');
        logger.warning('Captive portal check: Possible portal detected');
        return true;
    }
}

// Check DNS
async function checkDNS() {
    updateStatusItem('dns-status', 'checking', 'Testing...');

    try {
        const result = await fetchWithTimeout('https://dns.google/resolve?name=example.com', {}, 5000);
        updateStatusItem('dns-status', 'success', `Working (${result.time}ms)`);
        logger.success(`DNS resolution: OK (${result.time}ms)`);
        return true;
    } catch (error) {
        updateStatusItem('dns-status', 'error', 'Failed');
        logger.error('DNS resolution: Failed');
        return false;
    }
}

// Check HTTPS
async function checkHTTPS() {
    updateStatusItem('https-status', 'checking', 'Testing...');

    try {
        const result = await fetchWithTimeout('https://www.cloudflare.com/favicon.ico', {}, 5000);
        updateStatusItem('https-status', 'success', `Working (${result.time}ms)`);
        logger.success(`HTTPS connectivity: OK (${result.time}ms)`);
        return true;
    } catch (error) {
        updateStatusItem('https-status', 'error', 'Blocked');
        logger.error('HTTPS connectivity: Blocked or failed');
        return false;
    }
}

// Refresh all status checks
async function refreshStatus() {
    logger.info('Starting status checks...');

    await Promise.all([
        checkInternetConnectivity(),
        checkCaptivePortal(),
        checkDNS(),
        checkHTTPS()
    ]);

    logger.info('Status checks completed');
}

// Run detection tests
async function runDetectionTests() {
    const testItems = document.querySelectorAll('.test-item[data-test]');

    logger.info('Running captive portal detection tests...');

    for (const item of testItems) {
        const testName = item.dataset.test;
        const endpoint = DETECTION_ENDPOINTS[testName];
        const statusEl = item.querySelector('.test-status');
        const timeEl = item.querySelector('.test-time');

        statusEl.textContent = 'Testing...';
        statusEl.className = 'test-status running';
        timeEl.textContent = '—';

        try {
            const start = performance.now();
            const response = await fetchWithTimeout(endpoint.url, {}, 8000);
            const time = Math.round(performance.now() - start);

            statusEl.textContent = 'Reachable';
            statusEl.className = 'test-status success';
            timeEl.textContent = `${time}ms`;

            logger.success(`${testName}: Reachable (${time}ms)`);
        } catch (error) {
            if (error.name === 'AbortError') {
                statusEl.textContent = 'Timeout';
                statusEl.className = 'test-status warning';
                logger.warning(`${testName}: Timeout`);
            } else {
                statusEl.textContent = 'Blocked';
                statusEl.className = 'test-status error';
                logger.error(`${testName}: Blocked or unreachable`);
            }
            timeEl.textContent = '—';
        }
    }

    logger.info('Detection tests completed');
}

// Test custom URL
async function testCustomUrl() {
    const urlInput = document.getElementById('custom-url');
    const resultBox = document.getElementById('custom-url-result');
    const url = urlInput.value.trim();

    if (!url) {
        resultBox.innerHTML = '<p>Please enter a valid URL</p>';
        resultBox.className = 'result-box';
        return;
    }

    logger.info(`Testing custom URL: ${url}`);
    resultBox.innerHTML = '<p>Testing...</p>';
    resultBox.className = 'result-box';

    try {
        const start = performance.now();
        const response = await fetch(url, { mode: 'no-cors' });
        const time = Math.round(performance.now() - start);

        resultBox.className = 'result-box success';
        resultBox.innerHTML = `
            <p><strong>Status:</strong> Reachable</p>
            <p><strong>Response Time:</strong> ${time}ms</p>
            <p><strong>Mode:</strong> no-cors (limited info available)</p>
        `;
        logger.success(`Custom URL test: ${url} - Reachable (${time}ms)`);
    } catch (error) {
        resultBox.className = 'result-box error';
        resultBox.innerHTML = `
            <p><strong>Status:</strong> Failed</p>
            <p><strong>Error:</strong> ${error.message}</p>
        `;
        logger.error(`Custom URL test: ${url} - Failed: ${error.message}`);
    }
}

// Test redirect behavior
async function testRedirect() {
    const originalUrl = document.getElementById('redirect-original').value.trim();
    const expectedRedirect = document.getElementById('redirect-expected').value.trim();
    const resultBox = document.getElementById('redirect-result');

    if (!originalUrl) {
        resultBox.innerHTML = '<p>Please enter an original URL</p>';
        return;
    }

    logger.info(`Testing redirect: ${originalUrl}`);
    resultBox.innerHTML = '<p>Testing redirect behavior...</p>';

    try {
        const start = performance.now();

        // Create a test using an iframe to detect redirects
        const testResults = {
            originalUrl,
            expectedRedirect,
            timestamp: new Date().toISOString(),
            tests: []
        };

        // Test 1: Direct fetch (no-cors)
        try {
            await fetch(originalUrl, { mode: 'no-cors', redirect: 'manual' });
            testResults.tests.push({ name: 'Direct fetch', status: 'success' });
        } catch (e) {
            testResults.tests.push({ name: 'Direct fetch', status: 'failed', error: e.message });
        }

        // Test 2: Check if URL matches expected pattern
        if (expectedRedirect) {
            testResults.tests.push({
                name: 'Expected redirect configured',
                status: 'info',
                note: `Expecting redirect to: ${expectedRedirect}`
            });
        }

        const time = Math.round(performance.now() - start);

        resultBox.className = 'result-box';
        resultBox.innerHTML = `
            <pre>${JSON.stringify(testResults, null, 2)}</pre>
            <p style="margin-top: 10px; color: var(--text-muted); font-size: 0.85rem;">
                Note: Due to browser security restrictions, actual redirect detection may be limited.
                For full redirect testing, use browser developer tools Network tab.
            </p>
        `;

        logger.info(`Redirect test completed in ${time}ms`);
    } catch (error) {
        resultBox.className = 'result-box error';
        resultBox.innerHTML = `<p>Error: ${error.message}</p>`;
        logger.error(`Redirect test failed: ${error.message}`);
    }
}

// Update diagnostics
function updateDiagnostics() {
    // User Agent
    document.getElementById('user-agent').textContent = navigator.userAgent.substring(0, 50) + '...';

    // Online Status
    document.getElementById('online-status').textContent = navigator.onLine ? 'Online' : 'Offline';

    // Network Information API (if available)
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;

    if (connection) {
        document.getElementById('connection-type').textContent = connection.type || 'Unknown';
        document.getElementById('effective-type').textContent = connection.effectiveType || 'Unknown';
        document.getElementById('downlink').textContent = connection.downlink ? `${connection.downlink} Mbps` : 'Unknown';
        document.getElementById('rtt').textContent = connection.rtt ? `${connection.rtt} ms` : 'Unknown';
    } else {
        document.getElementById('connection-type').textContent = 'API not supported';
        document.getElementById('effective-type').textContent = 'API not supported';
        document.getElementById('downlink').textContent = 'API not supported';
        document.getElementById('rtt').textContent = 'API not supported';
    }

    logger.info('Diagnostics updated');
}

// Portal simulation
let sessionTimerInterval = null;

function openPortal(portalType) {
    const portal = PORTAL_TEMPLATES[portalType];
    if (!portal) return;

    const modal = document.getElementById('portal-modal');
    const modalContent = document.getElementById('modal-content');

    modalContent.innerHTML = portal.content;
    modal.classList.add('active');

    logger.info(`Opened ${portalType} portal simulation`);

    // Special handling for timeout portal
    if (portalType === 'timeout') {
        startSessionTimer();
    }
}

function closePortal() {
    const modal = document.getElementById('portal-modal');
    modal.classList.remove('active');

    if (sessionTimerInterval) {
        clearInterval(sessionTimerInterval);
        sessionTimerInterval = null;
    }

    logger.info('Portal closed');
}

function startSessionTimer() {
    let seconds = 30;
    const timerEl = document.getElementById('session-timer');

    sessionTimerInterval = setInterval(() => {
        seconds--;
        if (timerEl) {
            timerEl.textContent = seconds;
        }

        if (seconds <= 0) {
            clearInterval(sessionTimerInterval);
            logger.warning('Session timer expired');
            showPortalTimeout();
        }
    }, 1000);
}

function showPortalTimeout() {
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <div class="portal-container">
            <button class="portal-close" onclick="closePortal()">&times;</button>
            <div class="portal-logo" style="color: var(--error-color);">⏱️</div>
            <h2 class="portal-title" style="color: var(--error-color);">Session Expired</h2>
            <p class="portal-subtitle">Your session has timed out. Please reconnect.</p>
            <form class="portal-form" onsubmit="handlePortalSubmit(event, 'reconnect')">
                <button type="submit" class="portal-btn">Reconnect</button>
            </form>
        </div>
    `;
}

function handlePortalSubmit(event, portalType) {
    event.preventDefault();

    logger.success(`Portal form submitted: ${portalType}`);

    // Show success state
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <div class="portal-container portal-success">
            <button class="portal-close" onclick="closePortal()">&times;</button>
            <div class="portal-logo">✅</div>
            <h2 class="portal-title">Connected!</h2>
            <p class="portal-subtitle">You are now connected to the internet</p>
            <p style="margin-top: 20px; color: var(--text-muted); font-size: 0.9rem;">
                Portal type: <strong>${portalType}</strong><br>
                Time: <strong>${new Date().toLocaleTimeString()}</strong>
            </p>
            <button class="portal-btn" style="margin-top: 20px;" onclick="closePortal()">Close</button>
        </div>
    `;

    if (sessionTimerInterval) {
        clearInterval(sessionTimerInterval);
        sessionTimerInterval = null;
    }
}

function handleSocialLogin(provider) {
    logger.info(`Social login attempted: ${provider}`);

    // Simulate OAuth flow
    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <div class="portal-container">
            <button class="portal-close" onclick="closePortal()">&times;</button>
            <div class="portal-logo" style="animation: pulse 1s infinite;">🔄</div>
            <h2 class="portal-title">Connecting to ${provider}...</h2>
            <p class="portal-subtitle">Please wait while we authenticate</p>
        </div>
    `;

    // Simulate delay then success
    setTimeout(() => {
        handlePortalSubmit(new Event('submit'), `social-${provider}`);
    }, 2000);
}

function showUpgrade() {
    logger.info('Upgrade option selected');

    const modalContent = document.getElementById('modal-content');
    modalContent.innerHTML = `
        <div class="portal-container">
            <button class="portal-close" onclick="closePortal()">&times;</button>
            <div class="portal-logo">💳</div>
            <h2 class="portal-title">Upgrade Your Plan</h2>
            <p class="portal-subtitle">Get unlimited high-speed access</p>
            <div style="background: var(--bg-color); padding: 20px; border-radius: var(--radius); margin: 20px 0;">
                <h3 style="font-size: 2rem; margin-bottom: 8px;">$4.99</h3>
                <p style="color: var(--text-muted); font-size: 0.9rem;">24-hour unlimited access</p>
                <ul style="text-align: left; margin-top: 15px; font-size: 0.9rem; list-style: none;">
                    <li>✓ Unlimited data</li>
                    <li>✓ High-speed connection</li>
                    <li>✓ No throttling</li>
                    <li>✓ Connect up to 3 devices</li>
                </ul>
            </div>
            <form class="portal-form" onsubmit="handlePortalSubmit(event, 'upgrade')">
                <input type="text" class="portal-input" placeholder="Card Number" required>
                <div style="display: flex; gap: 10px;">
                    <input type="text" class="portal-input" placeholder="MM/YY" required style="flex: 1;">
                    <input type="text" class="portal-input" placeholder="CVV" required style="flex: 1;">
                </div>
                <button type="submit" class="portal-btn">Pay & Connect</button>
            </form>
        </div>
    `;
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    // Initial checks
    refreshStatus();
    updateDiagnostics();

    // Status refresh button
    document.getElementById('refresh-status').addEventListener('click', refreshStatus);

    // Detection tests button
    document.getElementById('run-detection-tests').addEventListener('click', runDetectionTests);

    // Custom URL test button
    document.getElementById('test-custom-url').addEventListener('click', testCustomUrl);

    // Redirect test button
    document.getElementById('test-redirect').addEventListener('click', testRedirect);

    // Diagnostics refresh button
    document.getElementById('refresh-diagnostics').addEventListener('click', updateDiagnostics);

    // Log controls
    document.getElementById('clear-log').addEventListener('click', () => logger.clear());
    document.getElementById('export-log').addEventListener('click', () => logger.export());

    // Portal simulation buttons
    document.querySelectorAll('.sim-btn[data-portal]').forEach(btn => {
        btn.addEventListener('click', () => {
            openPortal(btn.dataset.portal);
        });
    });

    // Close modal on outside click
    document.getElementById('portal-modal').addEventListener('click', (e) => {
        if (e.target.id === 'portal-modal') {
            closePortal();
        }
    });

    // Listen for online/offline events
    window.addEventListener('online', () => {
        logger.success('Network status changed: Online');
        refreshStatus();
    });

    window.addEventListener('offline', () => {
        logger.error('Network status changed: Offline');
        refreshStatus();
    });

    // Listen for network changes
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (connection) {
        connection.addEventListener('change', () => {
            logger.info('Network connection changed');
            updateDiagnostics();
        });
    }

    logger.info('Captive Portal QA Tool initialized');
});

// Make functions available globally for inline handlers
window.closePortal = closePortal;
window.handlePortalSubmit = handlePortalSubmit;
window.handleSocialLogin = handleSocialLogin;
window.showUpgrade = showUpgrade;

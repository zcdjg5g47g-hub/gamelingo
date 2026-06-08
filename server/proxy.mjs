import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import WebSocket from 'ws';

const PORT = process.env.PORT || 3001;
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_WS_URL = 'wss://api.elevenlabs.io/v1/scribe/realtime';

if (!ELEVENLABS_API_KEY) {
  console.error('❌ ELEVENLABS_API_KEY environment variable is required');
  process.exit(1);
}

const server = createServer();
const wss = new WebSocketServer({ server });

wss.on('connection', (clientWs, req) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const sourceLang = url.searchParams.get('source') || 'auto';
  const targetLang = url.searchParams.get('target') || 'en';

  console.log(`[+] New connection: source=${sourceLang}, target=${targetLang}`);

  // Build ElevenLabs URL with query params
  const elevenlabsUrl = `${ELEVENLABS_WS_URL}?source=${encodeURIComponent(sourceLang)}&target=${encodeURIComponent(targetLang)}`;

  // Connect to ElevenLabs with API key in headers
  const elevenlabsWs = new WebSocket(elevenlabsUrl, {
    headers: {
      'xi-api-key': ELEVENLABS_API_KEY,
    },
  });

  // When ElevenLabs connection opens, notify the client
  elevenlabsWs.on('open', () => {
    console.log(`[+] ElevenLabs connected for source=${sourceLang}, target=${targetLang}`);
    clientWs.send(JSON.stringify({ type: 'status', status: 'connected' }));
  });

  // Forward audio chunks from PWA → ElevenLabs
  clientWs.on('message', (data) => {
    if (elevenlabsWs.readyState === WebSocket.OPEN) {
      elevenlabsWs.send(data);
    }
  });

  // Forward translations from ElevenLabs → PWA
  elevenlabsWs.on('message', (data) => {
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(data);
    }
  });

  // Handle errors
  elevenlabsWs.on('error', (err) => {
    console.error('[!] ElevenLabs error:', err.message);
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(JSON.stringify({ type: 'error', message: 'ElevenLabs connection failed' }));
    }
  });

  clientWs.on('error', (err) => {
    console.error('[!] Client error:', err.message);
  });

  // Cleanup when either side disconnects
  const cleanup = () => {
    if (elevenlabsWs.readyState === WebSocket.OPEN || elevenlabsWs.readyState === WebSocket.CONNECTING) {
      elevenlabsWs.close();
    }
  };

  clientWs.on('close', () => {
    console.log('[-] Client disconnected');
    cleanup();
  });

  elevenlabsWs.on('close', () => {
    console.log('[-] ElevenLabs disconnected');
    if (clientWs.readyState === WebSocket.OPEN) {
      clientWs.close();
    }
  });
});

server.listen(PORT, () => {
  console.log(`\n🎮 GameLingo Proxy Server`);
  console.log(`   Listening on port ${PORT}`);
  console.log(`   ElevenLabs endpoint: ${ELEVENLABS_WS_URL}`);
  console.log(`   API key: ${ELEVENLABS_API_KEY.substring(0, 8)}...\n`);
});

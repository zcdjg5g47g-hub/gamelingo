# ElevenLabs Scribe v2 Realtime Integration

## WebSocket Endpoint
The ElevenLabs Scribe v2 Realtime API is accessed via WebSocket at:
`wss://api.elevenlabs.io/v1/scribe/realtime`

## Authentication
- Requires an `xi-api-key` header in the WebSocket handshake
- API key should be stored server-side, not in the client
- For a PWA, a proxy/backend service should handle the API key

## Audio Format
- Input: 16kHz monaural audio (the AudioCaptureService already uses 16000 sample rate)
- Format: Opus in WebM chunks (200ms intervals as configured)
- The server expects raw PCM or encoded audio chunks

## Message Protocol
Client → Server:
```json
{
  "type": "transcribe",
  "audio": "<base64_audio_chunk>",
  "language": "auto|en|ja|ko|zh..."
}
```

Server → Client:
```json
{
  "type": "transcription",
  "text": "Transcribed text",
  "language": "en",
  "is_final": true
}
```

## Current Implementation Note
The app uses a placeholder WebSocket URL (`wss://api.gamelingo.app/ws/translate`).
This needs to be updated to the real ElevenLabs endpoint once an API key is configured.

## Architecture Decision
For production, we need a lightweight backend proxy that:
1. Holds the ElevenLabs API key (never exposed to client)
2. Proxies WebSocket connections from the PWA to ElevenLabs
3. Optionally handles authentication/subscription checks

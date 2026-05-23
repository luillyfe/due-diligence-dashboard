import { useRef, useCallback, useEffect, useState } from "react";

export function useLiveAudio() {
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  
  const [toolData, setToolData] = useState<any>(null);

  const connect = useCallback(async () => {
    if (wsRef.current) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const wsProtocol = window.location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${wsProtocol}//${window.location.host}/live`);
      wsRef.current = ws;

      const audioCtx = new AudioContext({ sampleRate: 16000 });
      audioCtxRef.current = audioCtx;

      ws.onopen = () => {
        setIsConnected(true);
        nextStartTimeRef.current = audioCtx.currentTime;
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.audio) {
          playAudioChunk(audioCtx, msg.audio);
        }
        if (msg.interrupted) {
          nextStartTimeRef.current = audioCtx.currentTime;
        }
        if (msg.type === "tool_data") {
          setToolData(msg.data);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        disconnect();
      };

      const source = audioCtx.createMediaStreamSource(stream);
      const processor = audioCtx.createScriptProcessor(4096, 1, 1);
      processorRef.current = processor;
      
      processor.onaudioprocess = (e) => {
        if (!wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
        
        const floatData = e.inputBuffer.getChannelData(0);
        const pcm16 = new Int16Array(floatData.length);
        for (let i = 0; i < floatData.length; i++) {
          const s = Math.max(-1, Math.min(1, floatData[i]));
          pcm16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
        }
        
        const buffer = new ArrayBuffer(pcm16.length * 2);
        const view = new DataView(buffer);
        for (let i = 0; i < pcm16.length; i++) {
          view.setInt16(i * 2, pcm16[i], true);
        }
        
        let binary = '';
        const bytes = new Uint8Array(buffer);
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        
        wsRef.current.send(JSON.stringify({ audio: btoa(binary) }));
      };

      source.connect(processor);
      processor.connect(audioCtx.destination);
    } catch (err) {
      console.error("Failed to start recording:", err);
      disconnect();
    }
  }, []);

  const playAudioChunk = (audioCtx: AudioContext, base64PCM: string) => {
    const binaryString = atob(base64PCM);
    const len = binaryString.length;
    const floats = new Float32Array(len / 2);
    for (let i = 0; i < len / 2; i++) {
      const lsb = binaryString.charCodeAt(i * 2);
      const msb = binaryString.charCodeAt(i * 2 + 1);
      let int16 = lsb | (msb << 8);
      if (int16 >= 0x8000) int16 -= 0x10000;
      floats[i] = int16 / 0x8000;
    }
    
    // Gemini Live audio stream comes in at 24000 Hz
    const buffer = audioCtx.createBuffer(1, floats.length, 24000);
    buffer.getChannelData(0).set(floats);
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    source.connect(audioCtx.destination);
    
    if (nextStartTimeRef.current < audioCtx.currentTime) {
      nextStartTimeRef.current = audioCtx.currentTime;
    }
    source.start(nextStartTimeRef.current);
    nextStartTimeRef.current += buffer.duration;
  };

  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (processorRef.current) {
      processorRef.current.disconnect();
      processorRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(console.error);
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsConnected(false);
  }, []);

  useEffect(() => {
    return () => disconnect();
  }, [disconnect]);

  return { isConnected, connect, disconnect, toolData };
}

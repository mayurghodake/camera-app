import React, { useState, useEffect, useRef } from 'react';
import './CameraStream.css';

const CameraStream = () => {
    const [streaming, setStreaming] = useState(false);
    const [backendUrl, setBackendUrl] = useState(localStorage.getItem('backendUrl') || '');
    const [status, setStatus] = useState('Ready');
    const [stats, setStats] = useState({ fps: 0, frames: 0, latency: 0 });
    const [error, setError] = useState(null);

    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const streamRef = useRef(null);
    const intervalRef = useRef(null);

    const frameCountRef = useRef(0);
    const lastFpsUpdateRef = useRef(Date.now());
    const fpsCounterRef = useRef(0);

    useEffect(() => {
        localStorage.setItem('backendUrl', backendUrl);
    }, [backendUrl]);

    const startCamera = async () => {
        try {
            if (!backendUrl) {
                setError('Please enter a backend URL first');
                return;
            }

            setError(null);
            setStatus('Connecting to camera...');

            const constraints = {
                video: {
                    facingMode: 'environment', // Prefer back camera
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                }
            };

            const stream = await navigator.mediaDevices.getUserMedia(constraints);
            streamRef.current = stream;
            videoRef.current.srcObject = stream;

            setStreaming(true);
            setStatus('Live');

            // Start frame capture loop
            const targetFps = 10;
            const interval = Math.floor(1000 / targetFps);

            intervalRef.current = setInterval(captureAndSend, interval);
        } catch (err) {
            console.error('Error accessing camera:', err);
            setError('Camera access failed: ' + err.message);
            setStatus('Error');
        }
    };

    const stopCamera = () => {
        setStreaming(false);
        setStatus('Stopped');

        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    };

    const captureAndSend = async () => {
        if (!videoRef.current || !canvasRef.current) return;

        const canvas = canvasRef.current;
        const video = videoRef.current;
        const context = canvas.getContext('2d');

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(async (blob) => {
            if (!blob) return;

            const startTime = performance.now();
            const formData = new FormData();
            formData.append('frame', blob, 'frame.jpg');

            try {
                const response = await fetch(`${backendUrl}/upload_frame`, {
                    method: 'POST',
                    body: formData,
                });

                if (response.ok) {
                    const latency = Math.round(performance.now() - startTime);
                    frameCountRef.current++;
                    fpsCounterRef.current++;

                    // Update FPS every second
                    const now = Date.now();
                    if (now - lastFpsUpdateRef.current >= 1000) {
                        setStats(prev => ({
                            ...prev,
                            fps: fpsCounterRef.current,
                            frames: frameCountRef.current,
                            latency: latency
                        }));
                        fpsCounterRef.current = 0;
                        lastFpsUpdateRef.current = now;
                    } else {
                        setStats(prev => ({
                            ...prev,
                            frames: frameCountRef.current,
                            latency: latency
                        }));
                    }
                }
            } catch (err) {
                console.error('Upload failed:', err);
            }
        }, 'image/jpeg', 0.5); // 0.5 quality for better speed
    };

    return (
        <div className="camera-app-container">
            <header className="app-header">
                <div className="logo-container">
                    <span className="logo-icon">📸</span>
                    <h1>RoadEye <span className="highlight">Camera</span></h1>
                </div>
            </header>

            <main className="main-content">
                <div className={`video-container ${streaming ? 'active' : ''}`}>
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="camera-preview"
                    />
                    <canvas ref={canvasRef} style={{ display: 'none' }} />

                    {!streaming && (
                        <div className="video-placeholder">
                            <div className="placeholder-content">
                                <span className="icon">📷</span>
                                <p>Camera is off</p>
                            </div>
                        </div>
                    )}

                    <div className="status-overlay">
                        <span className={`status-dot ${status.toLowerCase()}`}></span>
                        <span className="status-text">{status}</span>
                    </div>
                </div>

                <div className="controls-section">
                    <div className="input-group">
                        <label htmlFor="backend">Backend URL (ngrok or Local IP)</label>
                        <input
                            id="backend"
                            type="text"
                            placeholder="https://your-ngrok.io or http://10.x.x.x:5000"
                            value={backendUrl}
                            onChange={(e) => setBackendUrl(e.target.value)}
                            disabled={streaming}
                        />
                    </div>

                    <div className="button-group">
                        {!streaming ? (
                            <button className="btn btn-primary" onClick={startCamera}>
                                Start Streaming
                            </button>
                        ) : (
                            <button className="btn btn-danger" onClick={stopCamera}>
                                Stop Streaming
                            </button>
                        )}
                    </div>

                    {error && <div className="error-message">{error}</div>}
                </div>

                <div className="stats-grid">
                    <div className="stat-item">
                        <span className="stat-value">{stats.fps}</span>
                        <span className="stat-label">FPS</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{stats.frames}</span>
                        <span className="stat-label">Frames Sent</span>
                    </div>
                    <div className="stat-item">
                        <span className="stat-value">{stats.latency}ms</span>
                        <span className="stat-label">Latency</span>
                    </div>
                </div>
            </main>

            <footer className="app-footer">
                <p>Deploy this to Netlify for secure camera access</p>
            </footer>
        </div>
    );
};

export default CameraStream;

import React, { useRef, useState, useEffect } from 'react';

interface CanvasDrawProps {
    onSubmit: (base64Image: string) => void;
    targetDraw: string;
}

export function CanvasDraw({ onSubmit, targetDraw }: CanvasDrawProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);

    useEffect(() => {
        // Disable scrolling when touch is within the canvas to prevent page drag
        const preventScroll = (e: TouchEvent) => e.preventDefault();
        const canvas = canvasRef.current;
        if (canvas) {
            canvas.addEventListener('touchstart', preventScroll, { passive: false });
            canvas.addEventListener('touchmove', preventScroll, { passive: false });
        }
        return () => {
            if (canvas) {
                canvas.removeEventListener('touchstart', preventScroll);
                canvas.removeEventListener('touchmove', preventScroll);
            }
        };
    }, []);

    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDrawing(true);
        draw(e);
    };

    const stopDrawing = () => {
        setIsDrawing(false);
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) ctx.beginPath(); // reset path
        }
    };

    const getCoordinates = (e: React.MouseEvent | React.TouchEvent, canvas: HTMLCanvasElement) => {
        const rect = canvas.getBoundingClientRect();
        if ('touches' in e) {
            return {
                x: e.touches[0].clientX - rect.left,
                y: e.touches[0].clientY - rect.top
            };
        }
        return {
            x: (e as React.MouseEvent).clientX - rect.left,
            y: (e as React.MouseEvent).clientY - rect.top
        };
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        const { x, y } = getCoordinates(e, canvas);

        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.strokeStyle = '#1C1C1E'; // iOS almost black

        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    };

    const handleSubmit = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        // Convert black/transparent drawing onto a white background to save nicely
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = canvas.width;
        tempCanvas.height = canvas.height;
        const tCtx = tempCanvas.getContext('2d');
        if (tCtx) {
            tCtx.fillStyle = '#FFFFFF';
            tCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
            tCtx.drawImage(canvas, 0, 0);
        }

        const base64 = tempCanvas.toDataURL('image/png');
        onSubmit(base64);
    };

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>

            <div className="slide-up" style={{ textAlign: 'center', marginBottom: '16px' }}>
                <p style={{ color: 'var(--text-secondary)', fontWeight: 600, fontSize: '0.85rem', letterSpacing: '0.1em' }}>A TUA MISSÃO:</p>
                <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)', marginTop: '8px' }}>{targetDraw}</h2>
            </div>

            <div className="card slide-up" style={{
                flex: 1,
                background: '#fafafa', // Quase branco para o canvas desenhável
                padding: 0,
                border: '4px solid var(--card-border)',
                overflow: 'hidden',
                position: 'relative',
                touchAction: 'none', // Previne zoom extra
                animationDelay: '0.1s',
                boxShadow: '0 10px 40px rgba(0,0,0,0.5)'
            }}>
                <canvas
                    ref={canvasRef}
                    width={window.innerWidth > 430 ? 382 : window.innerWidth - 48}
                    height={window.innerHeight * 0.5}
                    onMouseDown={startDrawing}
                    onMouseUp={stopDrawing}
                    onMouseOut={stopDrawing}
                    onMouseMove={draw}
                    onTouchStart={startDrawing}
                    onTouchEnd={stopDrawing}
                    onTouchMove={draw}
                    style={{ display: 'block', margin: '0 auto', cursor: 'crosshair' }}
                />
            </div>

            <div className="slide-up" style={{ display: 'flex', gap: '12px', marginTop: '16px', animationDelay: '0.2s' }}>
                <button
                    onClick={clearCanvas}
                    className="btn-secondary"
                    style={{ flex: 0.3 }}
                >
                    Limpar
                </button>
                <button className="btn-primary" onClick={handleSubmit} style={{ flex: 0.7 }}>
                    Submeter Arte
                </button>
            </div>

        </div>
    );
}

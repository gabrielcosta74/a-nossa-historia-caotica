import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function Lobby() {
    const navigate = useNavigate();
    const [mode, setMode] = useState<'create' | 'join'>('create');
    const [name, setName] = useState('');
    const [pin, setPin] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showTroll, setShowTroll] = useState(false);
    const [trollPos, setTrollPos] = useState<{ x: number | null, y: number | null }>({ x: null, y: null });

    const generatePin = () => Math.floor(1000 + Math.random() * 9000).toString();

    const moveTrollButton = (e?: React.MouseEvent | React.TouchEvent) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        // Tamanhos do Botão + Margens de Segurança
        const btnWidth = 140;
        const btnHeight = 60;

        // Área estrita utilizável do Ecrã Visível
        const maxX = window.innerWidth - btnWidth;
        const maxY = window.innerHeight - btnHeight;

        setTrollPos({
            x: Math.max(20, Math.floor(Math.random() * maxX)),
            y: Math.max(20, Math.floor(Math.random() * maxY))
        });
    };

    const handleInitialSubmit = () => {
        if (!name.trim()) return setError('Indica o teu nome!');
        if (mode === 'join' && (!pin.trim() || pin.length !== 4)) return setError('O PIN tem de ter 4 algarismos.');
        setError('');
        setShowTroll(true);
        setTrollPos({ x: null, y: null });
    };

    const handleCreateRoom = async () => {
        if (!name.trim()) return setError('Indica o teu nome!');
        setLoading(true);
        setError('');

        const newPin = generatePin();

        const { data, error: dbError } = await supabase
            .from('rooms')
            .insert({ pin: newPin, p1_name: name.trim() })
            .select('id')
            .single();

        setLoading(false);

        if (dbError || !data) {
            console.error(dbError);
            return setError('Erro ao criar sala. Tenta de novo.');
        }

        sessionStorage.setItem('player', JSON.stringify({ isPlayer1: true, name: name.trim() }));
        navigate(`/room/${data.id}`);
    };

    const handleJoinRoom = async () => {
        if (!name.trim()) return setError('Indica o teu nome!');
        if (!pin.trim() || pin.length !== 4) return setError('O PIN tem de ter 4 algarismos.');

        setLoading(true);
        setError('');

        const { data, error: dbError } = await supabase
            .from('rooms')
            .select('id, status, p2_name')
            .eq('pin', pin)
            .single();

        if (dbError || !data) {
            setLoading(false);
            return setError('Sala não encontrada com esse PIN.');
        }

        if (data.status !== 'lobby' || data.p2_name) {
            setLoading(false);
            return setError('A sala já está cheia ou em andamento.');
        }

        const { error: updateError } = await supabase
            .from('rooms')
            .update({ p2_name: name.trim() })
            .eq('id', data.id);

        setLoading(false);

        if (updateError) {
            return setError('Erro ao entrar na sala.');
        }

        sessionStorage.setItem('player', JSON.stringify({ isPlayer1: false, name: name.trim() }));
        navigate(`/room/${data.id}`);
    };

    return (
        <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '32px 24px', gap: '40px' }}>

            <div className="slide-up" style={{ textAlign: 'center', marginTop: '6vh', animationDelay: '0.1s' }}>
                <h1>Caos<br />Absoluto.</h1>
                <p style={{ marginTop: '16px' }}>Será que sobrevivem a isto?</p>
            </div>

            <div className="slide-up" style={{ display: 'flex', gap: '12px', background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '20px', animationDelay: '0.2s' }}>
                <button
                    style={{
                        flex: 1, padding: '14px', border: 'none', borderRadius: '14px', fontWeight: 600, fontSize: '1rem',
                        background: mode === 'create' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                        color: mode === 'create' ? '#fff' : 'rgba(255,255,255,0.4)',
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                    onClick={() => { setMode('create'); setError(''); }}
                >
                    Criar Sala
                </button>
                <button
                    style={{
                        flex: 1, padding: '14px', border: 'none', borderRadius: '14px', fontWeight: 600, fontSize: '1rem',
                        background: mode === 'join' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
                        color: mode === 'join' ? '#fff' : 'rgba(255,255,255,0.4)',
                        transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
                    }}
                    onClick={() => { setMode('join'); setError(''); }}
                >
                    Entrar
                </button>
            </div>

            <div className="card slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px', animationDelay: '0.3s' }}>
                <div>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'block', marginBottom: '12px' }}>
                        COMO TE CHAMAS?
                    </label>
                    <input
                        type="text"
                        placeholder="O teu nome..."
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                </div>

                {mode === 'join' && (
                    <div className="fade-in">
                        <label style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.05em', display: 'block', marginBottom: '12px' }}>
                            CÓDIGO SECRETO
                        </label>
                        <input
                            type="text"
                            placeholder="Ex: 1234"
                            value={pin}
                            onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))}
                            style={{ letterSpacing: '12px', fontSize: '1.8rem', fontWeight: 800, textAlign: 'center' }}
                        />
                    </div>
                )}
            </div>

            {error && <p className="fade-in" style={{ color: 'var(--accent-color)', textAlign: 'center', fontWeight: 500 }}>{error}</p>}

            <div className="slide-up" style={{ marginTop: 'auto', paddingBottom: '24px', animationDelay: '0.4s' }}>
                <button
                    className="btn-primary"
                    onClick={handleInitialSubmit}
                    disabled={loading || !name.trim() || (mode === 'join' && pin.length !== 4)}
                >
                    {loading ? 'A carregar...' : mode === 'create' ? 'Tudo Pronto' : 'Entrar na Sala'}
                </button>
            </div>

            {/* TROLL MODAL */}
            {showTroll && (
                <div className="fade-in" style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
                    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    padding: '24px'
                }}>
                    <div className="card slide-up" style={{ textAlign: 'center', width: '100%', maxWidth: '400px', padding: '40px 24px' }}>
                        <h2 style={{ fontSize: '2rem', marginBottom: '32px', color: 'var(--text-primary)' }}>O Gabriel é fofinho?</h2>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', alignItems: 'center', minHeight: '60px' }}>
                            <button
                                className="btn-primary"
                                onClick={() => {
                                    setShowTroll(false);
                                    mode === 'create' ? handleCreateRoom() : handleJoinRoom();
                                }}
                                style={{ width: '120px', padding: '14px', zIndex: 10000 }}
                            >
                                Sim
                            </button>

                            <button
                                className="btn-secondary"
                                onTouchStart={(e) => { e.preventDefault(); moveTrollButton(); }}
                                onClick={moveTrollButton}
                                style={{
                                    width: '120px',
                                    padding: '14px',
                                    position: trollPos.x !== null ? 'fixed' : 'relative',
                                    left: trollPos.x !== null ? trollPos.x : 'auto',
                                    top: trollPos.y !== null ? trollPos.y : 'auto',
                                    transition: 'all 0.1s ease-out',
                                    zIndex: 10001
                                }}
                            >
                                Não
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import type { Room, PlayerState } from '../types/game';
import { THEMES } from '../data/themes';
import { CanvasDraw } from '../components/CanvasDraw';

export default function RoomPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState<Room | null>(null);
    const [player, setPlayer] = useState<PlayerState | null>(null);
    const [guessInput, setGuessInput] = useState('');

    useEffect(() => {
        const sess = sessionStorage.getItem('player');
        if (!sess) {
            navigate('/');
            return;
        }
        setPlayer(JSON.parse(sess));

        const fetchRoom = async () => {
            const { data, error } = await supabase.from('rooms').select('*').eq('id', id).single();
            if (error || !data) {
                navigate('/');
                return;
            }
            setRoom(data);
        };
        fetchRoom();

        const channel = supabase.channel(`room:${id}`)
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `id=eq.${id}` }, (payload) => {
                setRoom(payload.new as Room);
            }).subscribe();

        return () => { supabase.removeChannel(channel); };
    }, [id, navigate]);

    if (!room || !player) return <div className="fade-in" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>A sincronizar neurónios...</div>;

    const updateRoom = async (updates: Partial<Room>) => {
        await supabase.from('rooms').update(updates).eq('id', room.id);
    };

    const handleStartGame = async (themeId: string) => {
        const theme = THEMES.find(t => t.id === themeId);
        if (!theme) return;

        const formatTarget = (text: string) =>
            text.replace(/\[P1\]/g, room.p1_name || 'Jogador 1')
                .replace(/\[P2\]/g, room.p2_name || 'Jogador 2');

        const shuffled = [...theme.drawTargets].sort(() => 0.5 - Math.random());

        await updateRoom({
            theme_id: themeId,
            p1_target: formatTarget(shuffled[0]),
            p2_target: formatTarget(shuffled[1]),
            p1_target_2: formatTarget(shuffled[2]),
            p2_target_2: formatTarget(shuffled[3]),
            status: 'p1_drawing_1'
        });
    };

    const handleDrawingSubmit = async (base64: string) => {
        if (room.status === 'p1_drawing_1') await updateRoom({ p1_drawing_base64: base64, status: 'p2_guessing_1' });
        else if (room.status === 'p2_drawing_1') await updateRoom({ p2_drawing_base64: base64, status: 'p1_guessing_1' });
        else if (room.status === 'p1_drawing_2') await updateRoom({ p1_drawing_base64_2: base64, status: 'p2_guessing_2' });
        else if (room.status === 'p2_drawing_2') await updateRoom({ p2_drawing_base64_2: base64, status: 'p1_guessing_2' });
    };

    const handleGuessSubmit = async () => {
        if (!guessInput.trim()) return;

        if (room.status === 'p2_guessing_1') await updateRoom({ p2_guess: guessInput.trim(), status: 'p2_drawing_1' });
        else if (room.status === 'p1_guessing_1') await updateRoom({ p1_guess: guessInput.trim(), status: 'p1_drawing_2' });
        else if (room.status === 'p2_guessing_2') await updateRoom({ p2_guess_2: guessInput.trim(), status: 'p2_drawing_2' });
        else if (room.status === 'p1_guessing_2') {
            await updateRoom({ p1_guess_2: guessInput.trim(), status: 'generating_story' });
            supabase.functions.invoke('generate-story', { body: { roomId: room.id } }).catch(console.error);
        }
        setGuessInput('');
    };

    const isMyDrawingTurn = () => (player.isPlayer1 && (room.status === 'p1_drawing_1' || room.status === 'p1_drawing_2')) || (!player.isPlayer1 && (room.status === 'p2_drawing_1' || room.status === 'p2_drawing_2'));
    const isMyGuessingTurn = () => (player.isPlayer1 && (room.status === 'p1_guessing_1' || room.status === 'p1_guessing_2')) || (!player.isPlayer1 && (room.status === 'p2_guessing_1' || room.status === 'p2_guessing_2'));

    const getTargetWord = () => {
        if (room.status === 'p1_drawing_1') return room.p1_target!;
        if (room.status === 'p2_drawing_1') return room.p2_target!;
        if (room.status === 'p1_drawing_2') return room.p1_target_2!;
        if (room.status === 'p2_drawing_2') return room.p2_target_2!;
        return '';
    };

    const getImageToGuess = () => {
        if (room.status === 'p2_guessing_1') return room.p1_drawing_base64!;
        if (room.status === 'p1_guessing_1') return room.p2_drawing_base64!;
        if (room.status === 'p2_guessing_2') return room.p1_drawing_base64_2!;
        if (room.status === 'p1_guessing_2') return room.p2_drawing_base64_2!;
        return '';
    };

    return (
        <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: '32px 24px', gap: '32px', maxWidth: '100%', overflowX: 'hidden' }}>

            {/* LOBBY */}
            {room.status === 'lobby' && (
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                    <div className="slide-up">
                        <p style={{ color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.1em', marginBottom: '8px', fontSize: '0.85rem' }}>O VOSSO PIN SECRETO</p>
                        <h1 style={{ fontSize: '4.5rem', letterSpacing: '12px', color: 'var(--text-primary)', textShadow: '0 0 30px rgba(255,255,255,0.2)' }}>{room.pin}</h1>
                        <div style={{ margin: '32px 0' }}>
                            <p style={{ fontSize: '1.25rem', lineHeight: '1.8' }}>
                                <span style={{ color: 'var(--text-primary)' }}>{room.p1_name}</span> a postos.<br />
                                {room.p2_name ? <span style={{ color: 'var(--accent-color)', fontWeight: 600 }}>{room.p2_name} juntou-se ao caos!</span> : <span className="fade-in" style={{ animationIterationCount: 'infinite', animationDuration: '2s' }}>A aguardar a vítima 2...</span>}
                            </p>
                        </div>
                    </div>

                    {player.isPlayer1 && room.p2_name && (
                        <div className="card slide-up" style={{ marginTop: 'auto', animationDelay: '0.2s', textAlign: 'left' }}>
                            <h3 style={{ marginBottom: '20px', fontSize: '1.2rem' }}>Escolhe o Cenário</h3>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                {THEMES.map(t => (
                                    <button key={t.id} className="btn-secondary" onClick={() => handleStartGame(t.id)}>
                                        {t.title}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {!player.isPlayer1 && room.p2_name && (
                        <div className="card slide-up" style={{ marginTop: 'auto', animationDelay: '0.2s' }}>
                            <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem' }}>À espera que <b style={{ color: '#fff' }}>{room.p1_name}</b> escolha o tema. Prepara o dedo.</p>
                        </div>
                    )}
                </div>
            )}

            {/* DRAWING */}
            {room.status.includes('drawing') && (
                <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {isMyDrawingTurn() ? (
                        <CanvasDraw targetDraw={getTargetWord()} onSubmit={handleDrawingSubmit} />
                    ) : (
                        <div className="slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '24px', filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.2))' }}>🎨</div>
                            <h2>A aguardar a "arte"...</h2>
                            <p style={{ marginTop: '12px', fontSize: '1.1rem' }}>O outro jogador acha que sabe desenhar. Prepara-te para sofrer.</p>
                        </div>
                    )}
                </div>
            )}

            {/* GUESSING */}
            {room.status.includes('guessing') && (
                <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                    {isMyGuessingTurn() ? (
                        <div className="slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>O que raio é isto?</h2>
                            <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: '24px' }}>Tenta adivinhar. Boa sorte.</p>

                            <div className="card" style={{ padding: '8px', marginBottom: '32px', background: '#fff' }}>
                                <img src={getImageToGuess()} alt="Desenho" style={{ width: '100%', borderRadius: '16px', display: 'block' }} />
                            </div>

                            <div style={{ marginTop: 'auto' }}>
                                <input
                                    type="text"
                                    value={guessInput}
                                    onChange={e => setGuessInput(e.target.value)}
                                    placeholder="Palpite..."
                                    autoFocus
                                    style={{ marginBottom: '24px', textAlign: 'center', fontSize: '1.5rem' }}
                                    onKeyDown={e => e.key === 'Enter' && handleGuessSubmit()}
                                />
                                <button className="btn-primary" onClick={handleGuessSubmit} disabled={!guessInput.trim()}>
                                    Certeza Absoluta
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                            <div style={{ fontSize: '4rem', marginBottom: '24px', filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.2))' }}>🤔</div>
                            <h2>Análise Artística...</h2>
                            <p style={{ marginTop: '12px', fontSize: '1.1rem' }}>Eles estão a queimar neurónios para perceber o teu desenho.</p>
                        </div>
                    )}
                </div>
            )}

            {/* GENERATING */}
            {room.status === 'generating_story' && (
                <div className="fade-in slide-up" style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', textAlign: 'center' }}>
                    <div style={{ fontSize: '4.5rem', marginBottom: '24px', filter: 'drop-shadow(0 0 30px var(--accent-glow))' }}>🎭</div>
                    <h2 style={{ color: 'var(--accent-color)' }}>A afiar as facas...</h2>
                    <p style={{ marginTop: '16px', fontSize: '1.15rem' }}>A IA do Comedy Central está a juntar os vossos podres para o Roast Final. Aguarda.</p>
                </div>
            )}

            {/* REVEAL */}
            {room.status === 'reveal' && (() => {
                let parsedStory: any;
                try {
                    parsedStory = typeof room.final_story === 'string' ? JSON.parse(room.final_story) : room.final_story;
                } catch {
                    parsedStory = { story: room.final_story, p1_score: 0, p2_score: 0, winner: 'Empate Técnico' };
                }

                return (
                    <div className="fade-in" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', paddingBottom: '40px' }}>
                        <div className="slide-up" style={{ textAlign: 'center', marginBottom: '32px', marginTop: '16px' }}>
                            <div style={{ display: 'inline-block', padding: '6px 16px', background: 'rgba(255, 255, 255, 0.1)', color: '#fff', borderRadius: '100px', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '0.05em', marginBottom: '16px' }}>
                                O VENCEDOR É...
                            </div>
                            <h1 style={{ fontSize: '2.5rem', color: 'var(--accent-color)', filter: 'drop-shadow(0 0 10px rgba(244, 63, 94, 0.5))' }}>
                                {parsedStory?.winner || 'O Caos'}
                            </h1>
                        </div>

                        <div className="slide-up" style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginBottom: '40px', animationDelay: '0.1s' }}>
                            <div className="card" style={{ flex: 1, textAlign: 'center', padding: '20px', background: parsedStory?.winner === room.p1_name ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255,255,255,0.03)', border: parsedStory?.winner === room.p1_name ? '2px solid var(--accent-color)' : '' }}>
                                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>{room.p1_name}</h3>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginTop: '8px' }}>{parsedStory?.p1_score || 0}%</p>
                            </div>
                            <div className="card" style={{ flex: 1, textAlign: 'center', padding: '20px', background: parsedStory?.winner === room.p2_name ? 'rgba(244, 63, 94, 0.1)' : 'rgba(255,255,255,0.03)', border: parsedStory?.winner === room.p2_name ? '2px solid var(--accent-color)' : '' }}>
                                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-secondary)' }}>{room.p2_name}</h3>
                                <p style={{ fontSize: '2.5rem', fontWeight: 800, color: '#fff', marginTop: '8px' }}>{parsedStory?.p2_score || 0}%</p>
                            </div>
                        </div>

                        <div className="card slide-up" style={{ marginBottom: '40px', animationDelay: '0.2s', borderTop: '4px solid var(--accent-color)' }}>
                            <h3 style={{ marginBottom: '16px', color: 'var(--accent-color)' }}>A História</h3>
                            <p style={{ fontSize: '1.15rem', lineHeight: '1.6', color: 'var(--text-primary)' }}>
                                {parsedStory?.story || 'Ocorreu um erro épico na galáxia da IA e não temos história, mas o amor vive sempre!'}
                            </p>
                        </div>

                        <p className="slide-up" style={{ textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 600, letterSpacing: '0.1em', fontSize: '0.9rem', marginBottom: '24px', animationDelay: '0.3s' }}>
                            GALERIA DOS HORRORES (AS PROVAS)
                        </p>

                        <div className="slide-up" style={{ display: 'flex', flexDirection: 'column', gap: '32px', marginBottom: '40px', animationDelay: '0.4s' }}>
                            {[
                                { author: room.p1_name, target: room.p1_target, guesser: room.p2_name, guess: room.p1_guess, img: room.p1_drawing_base64 },
                                { author: room.p2_name, target: room.p2_target, guesser: room.p1_name, guess: room.p2_guess, img: room.p2_drawing_base64 },
                                { author: room.p1_name, target: room.p1_target_2, guesser: room.p2_name, guess: room.p1_guess_2, img: room.p1_drawing_base64_2 },
                                { author: room.p2_name, target: room.p2_target_2, guesser: room.p1_name, guess: room.p2_guess_2, img: room.p2_drawing_base64_2 }
                            ].map((round, idx) => (
                                <div key={idx} className="card" style={{ padding: '0', overflow: 'hidden' }}>
                                    <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid var(--card-border)' }}>
                                        <p style={{ fontSize: '0.95rem' }}><b style={{ color: '#fff' }}>{round.author}</b> tentou desenhar:</p>
                                        <p style={{ color: 'var(--accent-color)', fontWeight: 600, fontSize: '1.1rem', marginTop: '4px' }}>{round.target}</p>
                                    </div>
                                    <div style={{ background: '#fff' }}>
                                        <img src={round.img!} style={{ width: '100%', display: 'block', opacity: 0.95 }} />
                                    </div>
                                    <div style={{ padding: '16px 20px', background: 'rgba(255,255,255,0.02)', borderTop: '1px solid var(--card-border)' }}>
                                        <p style={{ fontSize: '0.95rem' }}>E <b style={{ color: '#fff' }}>{round.guesser}</b> achou que era:</p>
                                        <p style={{ color: 'var(--text-primary)', fontWeight: 700, fontSize: '1.1rem', marginTop: '4px' }}>"{round.guess}"</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="slide-up" style={{ animationDelay: '0.5s' }}>
                            <button className="btn-secondary" onClick={() => navigate('/')}>Voltar ao Início</button>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

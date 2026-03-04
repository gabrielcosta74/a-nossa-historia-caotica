export type RoomStatus =
    | 'lobby'
    // R1
    | 'p1_drawing_1'
    | 'p2_guessing_1'
    | 'p2_drawing_1'
    | 'p1_guessing_1'
    // R2
    | 'p1_drawing_2'
    | 'p2_guessing_2'
    | 'p2_drawing_2'
    | 'p1_guessing_2'
    | 'generating_story'
    | 'reveal';

export interface Room {
    id: string;
    pin: string;
    status: RoomStatus;
    theme_id: string | null;
    p1_name: string | null;
    p2_name: string | null;
    // Ronda 1
    p1_target: string | null;
    p2_target: string | null;
    p1_drawing_base64: string | null;
    p2_drawing_base64: string | null;
    p1_guess: string | null;
    p2_guess: string | null;
    // Ronda 2
    p1_target_2: string | null;
    p2_target_2: string | null;
    p1_drawing_base64_2: string | null;
    p2_drawing_base64_2: string | null;
    p1_guess_2: string | null;
    p2_guess_2: string | null;

    final_story: any | null; // Pode ser JSON estruturado depois
    created_at: string;
}

export interface PlayerState {
    isPlayer1: boolean; // true = P1, false = P2
    name: string;
}

// Tema Atualizado para suportar o Pictionary
export interface ThemeOption {
    id: string;
    title: string;
    description: string;
    drawTargets: string[]; // Ex: ["Um pinguim a chorar", "Nero a cozinhar", "O Brad Pitt sem-abrigo"]
}

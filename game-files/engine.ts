
export const MAKS_ENERGIA: number = 10;

export type Kierunek = "lewo" | "prawo";
export type Akcja = "karta" | "bezpiecznik" | "napraw" | "wyjdz";

export interface Stan {
    pokoj: number;
    energia: number;
    karta: boolean;
    bezpiecznik: boolean;
    zasilanie: boolean;
    koniec: boolean;
    wygrana: boolean;
    historia: string[];
}

export function stanPoczatkowy(): Stan {
    return {
        pokoj: 1,
        energia: MAKS_ENERGIA,
        karta: false,
        bezpiecznik: false,
        zasilanie: false,
        koniec: false,
        wygrana: false,
        historia: []
    }
}

import { MAKS_ENERGIA, stanPoczatkowy } from "./engine.ts";
import type { Stan, Kierunek, Akcja } from "./engine.ts";

function pobierzElement(id: string): HTMLElement {
    const element: HTMLElement | null = document.getElementById(id);
    if (element === null) {
        throw new Error("Nie znaleziono elementu o id: " + id);
    }
    return element;
}

class Gra {
    public stan: Stan;
    public wyjscie: HTMLElement;

    constructor() {
        this.stan = stanPoczatkowy();
        this.wyjscie = pobierzElement("wyjscie");
    }

    wypisz(tekst: string): void {
        this.wyjscie.textContent += tekst + "\n";
        this.wyjscie.scrollTop = this.wyjscie.scrollHeight;
    }

    start(): void {
        this.stan = stanPoczatkowy();
        this.wyjscie.textContent = "";
        this.wypisz("UCIECZKA Z SERWEROWNI. Zasilanie awaryjne wystarczy na 10 tur.");
        this.pomoc(false);
        this.rozejrzyj(false);

        this.stan.historia.push("gra.start()");
    }

    zakonczTure(): void {
        this.stan.energia = this.stan.energia - 1;
        this.wypisz("Pozostala energia: " + this.stan.energia);
        if (this.stan.wygrana) {
            this.wypisz("WYGRANA! Drzwi otwarte. Mozesz wrocic do domu.");
        } else if (this.stan.energia === 0) {
            this.stan.koniec = true;
            this.wypisz("PRZEGRANA. Zasilanie awaryjne padlo. Kliknij start.");
        }
    }

    nazwaPokoju(numer: number): string {
        this.stan.historia.push(`gra.nazwaPokoju(${numer})`);
        switch (numer) {
            case 1: return "Recepcja";
            case 2: return "Magazyn";
            case 3: return "Serwerownia";
            case 4: return "Wyjście";
            default: return "Nieznane pomieszczenie";
        }

    }
    pomoc(saveToHistory: boolean = true): void {
        this.wypisz("Dostepne przyciski: start, pomoc, status, mapa, rozejrzyj, historia, lewo, prawo, karta, bezpiecznik, napraw, wyjdz, exportJSON, importJSON");
        this.wypisz("start: Resetuje wszystkie zmienne, wypisuje pomoc i opis");
        this.wypisz("pomoc: Wypisuje komendy i zasady");
        this.wypisz("status: Pokazuje aktualne dane");
        this.wypisz("mapa: Pętlą wypisuje cztery pokoje i zaznacza aktualny");
        this.wypisz("rozejrzyj: Opisuje aktualny pokój i przedmioty");
        this.wypisz("lewo / prawo: ruch w podanym kierunku");
        this.wypisz("karta, bezpiecznik, napraw, wyjdz: wykonuja akcje");
        this.wypisz("historia: wyswietla historie wpisanych komend");
        this.wypisz("exportJSON / importJSON: zapis i wczytanie stanu gry (pole tekstowe pod przyciskami)");

        if (saveToHistory)
            this.stan.historia.push("gra.pomoc()");
    }
    status(): void {
        this.wypisz(`Pokój: ${this.stan.pokoj}(${this.nazwaPokoju(this.stan.pokoj)})`);
        this.wypisz(`Energia: ${this.stan.energia}`);
        this.wypisz(`Karta: ${this.stan.karta ? "tak" : "nie"}`);
        this.wypisz(`Bezpiecznik: ${this.stan.bezpiecznik ? "tak" : "nie"}`);
        this.wypisz(`Zasilanie: ${this.stan.zasilanie ? "tak" : "nie"}`);

        let statusGry: string = "";
        if (this.stan.wygrana)
            statusGry = "wygrana";
        else if (this.stan.koniec)
            statusGry = "przegrana";
        else
            statusGry = "w trakcie";

        this.wypisz(`Status gry: ${statusGry}`);

        this.stan.historia.push("gra.status()");
    }
    mapa(saveToHistory: boolean = true): void {
        for (let i: number = 1; i <= 4; i++) {
            this.wypisz(`${i} ${this.nazwaPokoju(i)}${i === this.stan.pokoj ? " <-- jestes tutaj" : ""}`);
        }

        if (saveToHistory)
            this.stan.historia.push("gra.mapa()");
    }
    rozejrzyj(saveToHistory: boolean = true): void {
        switch (this.stan.pokoj) {
            case 1: {
                if (!this.stan.karta)
                    this.wypisz("Karta leży na biurku");
                break;
            }
            case 2: {
                if (!this.stan.bezpiecznik && !this.stan.zasilanie)
                    this.wypisz("Bezpiecznik leży na półce");
                break;
            }
            case 3: {
                if (this.stan.zasilanie)
                    this.wypisz("Zasilanie działa");
                else
                    this.wypisz("Zasilanie nie działa");
                break;
            }
            case 4: {
                this.wypisz("Wymagania: musisz znaleźć kartę i bezpiecznik, przywrócić zasilanie i wyjść");
                break;
            }
        }

        if (saveToHistory)
            this.stan.historia.push("gra.rozejrzyj()");
    }

    historia(): void {
        this.wypisz("Historia: " + this.stan.historia.join(", "));
    }

    idz(kierunek: Kierunek): void {
        if (this.stan.koniec) {
            this.wypisz("Koniec gry, nie mozesz sie ruszyc");
            return;
        }
        let nastepnyPokoj: number = this.stan.pokoj;
        switch (kierunek) {
            case "prawo": {
                nastepnyPokoj += 1;
                break;
            }
            case "lewo": {
                nastepnyPokoj -= 1;
                break;
            }
            default: {
                this.wypisz("nieznany kierunek, dostepne opcje: \"prawo\", \"lewo\"");
                return;
            }
        }
        if (1 > nastepnyPokoj || nastepnyPokoj > 4) {
            this.wypisz("nie mozesz wejsc w sciane");
            return;
        }

        this.stan.pokoj = nastepnyPokoj;
        this.rozejrzyj(false);
        this.zakonczTure();

        this.stan.historia.push(`gra.idz(${kierunek})`);
    }

    akcja(co: Akcja): void {
        if (this.stan.koniec === true) {
            this.wypisz("Nie mozesz wykonac akcji nie ma aktywnej gry.");
            return;
        }
        switch (co) {
            case "karta":
                {
                    if (this.stan.pokoj == 1 && this.stan.karta == false) {
                        this.stan.karta = true;
                        this.wypisz("Zabierasz karte.");
                    } else {
                        this.wypisz("Tutaj nie ma karty do zabrania");
                        return;
                    }
                    break;
                }
            case "bezpiecznik":
                {
                    if (this.stan.pokoj == 2 && this.stan.bezpiecznik == false && this.stan.zasilanie == false) {
                        this.stan.bezpiecznik = true;
                        this.wypisz("Zabierasz bezpiecznik.");
                    } else {
                        this.wypisz("Tutaj nie ma bezpiecznika do zabrania");
                        return;
                    }
                    break;
                }
            case "napraw":
                {
                    if (this.stan.pokoj == 3 && this.stan.bezpiecznik == true && this.stan.zasilanie == false) {
                        this.stan.bezpiecznik = false;
                        this.stan.zasilanie = true;
                        this.wypisz("Naprawiles zasilanie!");
                    } else {
                        this.wypisz("Nie możesz teraz naprawić zasilania.");
                        return;
                    }
                    break;
                }
            case "wyjdz":
                {
                    if (this.stan.pokoj == 4 && this.stan.karta == true && this.stan.zasilanie == true) {
                        this.stan.wygrana = true;
                        this.stan.koniec = true;
                        this.wypisz("Wychodzisz z gry udalo ci sie przywrocic zasilanie!");
                    }
                    else {
                        this.wypisz("Nie mozesz teraz wyjsc z gry.");
                        return;
                    }
                    break;
                }
        }
        this.zakonczTure();
        this.stan.historia.push(`gra.akcja(${co})`);
    }

    importJSON(input: string): string | undefined {
        let data: any;
        try {
            data = JSON.parse(input);
        }
        catch (e) {
            return "niepoprawny JSON"
        }

        if (data == null || typeof data != "object") return "niepoprawny JSON"

        if (typeof data.pokoj != "number") return "pokoj musi byc liczba";
        if (data.pokoj > 4 || data.pokoj < 1) return "niepoprawny pokoj";

        if (typeof data.energia != "number") return "energia musi byc liczba";
        if (data.energia > MAKS_ENERGIA || data.energia < 0) return "niepoprawna ilosc energii";

        if (typeof data.karta != "boolean") return "karta musi byc typem logicznym";
        if (typeof data.bezpiecznik != "boolean") return "bezpiecznik musi byc typem logicznym";
        if (typeof data.zasilanie != "boolean") return "zasilanie musi byc typem logicznym";
        if (typeof data.koniec != "boolean") return "koniec musi byc typem logicznym";
        if (typeof data.wygrana != "boolean") return "wygrana musi byc typem logicznym";

        if (!Array.isArray(data.historia)) return "historia musi byc tablica";

        this.stan = data as Stan;

        this.stan.historia.push(`gra.importJSON(${input})`);

        this.rozejrzyj(false);
        this.mapa(false);
        return undefined;
    }


    exportJSON(): string {
        this.stan.historia.push("gra.exportJSON()");
        return JSON.stringify(this.stan);
    }
}

let gra: Gra = new Gra();

gra.start();

function przycisk(id: string, funkcja: () => void): void {
    pobierzElement(id).addEventListener("click", funkcja);
}

przycisk("btn-start", () => gra.start());
przycisk("btn-pomoc", () => gra.pomoc());
przycisk("btn-status", () => gra.status());
przycisk("btn-mapa", () => gra.mapa());
przycisk("btn-rozejrzyj", () => gra.rozejrzyj());
przycisk("btn-historia", () => gra.historia());
przycisk("btn-lewo", () => gra.idz("lewo"));
przycisk("btn-prawo", () => gra.idz("prawo"));
przycisk("btn-karta", () => gra.akcja("karta"));
przycisk("btn-bezpiecznik", () => gra.akcja("bezpiecznik"));
przycisk("btn-napraw", () => gra.akcja("napraw"));
przycisk("btn-wyjdz", () => gra.akcja("wyjdz"));

przycisk("btn-export", () => {
    const pole = pobierzElement("json") as HTMLTextAreaElement;
    pole.value = gra.exportJSON();
});
przycisk("btn-import", () => {
    const pole = pobierzElement("json") as HTMLTextAreaElement;
    const wynik: string | undefined = gra.importJSON(pole.value);
    if (wynik) gra.wypisz(wynik);
});
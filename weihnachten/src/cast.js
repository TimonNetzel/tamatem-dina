// Besetzung der beiden Hauptrollen. Gleiches Spiel, andere Figuren: build.mjs setzt __CAST__ je Ausgabedatei.
// Die Rollen heißen im Code immer 'dina' (Journalistin) und 'tam' (Mitermittler).
export const CASTS = {
  dina: { file: 'spiel.html', key: 'wer-hat-weihnachten-geschuettelt-v1', langs: ['de', 'en', 'ar'],
    dina: ['Dina', 'Dina', 'دينا'], tam: ['Tamatem', 'Tamatem', 'طماطم'], both: ['Tamatem & Dina', 'Tamatem & Dina', 'طماطم ودينا'] },
  elke: { file: 'spiel-elke-thomas.html', key: 'wer-hat-weihnachten-geschuettelt-elke-thomas-v1', langs: ['de'], // auf Wunsch nur deutsch
    dina: ['Elke', 'Elke', 'Elke'], tam: ['Thomas', 'Thomas', 'Thomas'], both: ['Elke & Thomas', 'Elke & Thomas', 'Elke & Thomas'] },
};
export const ID = typeof __CAST__ === 'string' ? __CAST__ : 'dina';
export const CAST = CASTS[ID];

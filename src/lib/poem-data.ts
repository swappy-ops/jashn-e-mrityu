export interface PoemLine {
  id: number;
  text: string;
  type: 'life' | 'death' | 'liminal';
  section?: 'opening' | 'acrostic' | 'question' | 'closing';
}

export const poemLines: PoemLine[] = [
  { id: 1, text: "maut ka mela", type: "death", section: "opening" },
  { id: 2, text: "band hoke,", type: "death", section: "opening" },
  { id: 3, text: "ikhtala hogaya hai.", type: "death", section: "opening" },
  { id: 4, text: "Maidaan pe ab,", type: "liminal", section: "opening" },
  { id: 5, text: "mrityu ko sankoch", type: "death", section: "opening" },
  { id: 6, text: "aur zindagi ko santushti", type: "life", section: "opening" },
  { id: 7, text: "puraskaar mei mili hai.", type: "liminal", section: "opening" },
  { id: 8, text: "ikaagrit, mai apna dhyaan karta hu.", type: "life", section: "opening" },
  { id: 9, text: "sochta, mai aaj ka schedule hu.", type: "liminal", section: "opening" },
  { id: 10, text: "maut ke mele se", type: "death", section: "opening" },
  { id: 11, text: "zindagi ka rangmanch", type: "life", section: "opening" },
  { id: 12, text: "chheen liya gaya hai.", type: "death", section: "opening" },
  { id: 13, text: "aakarshit, naya event karta hai.", type: "life", section: "opening" },
  { id: 14, text: "aaj maidan mein", type: "life", section: "opening" },
  { id: 15, text: "sammelan hai.", type: "life", section: "opening" },
  { id: 16, text: "aaj mela apna kaaryakram", type: "life", section: "opening" },
  { id: 17, text: "sampradaanit karta hai.", type: "life", section: "opening" },
  { id: 18, text: "aajao aajao", type: "life", section: "opening" },
  { id: 19, text: "zindagi ki jeet hui hai.", type: "life", section: "opening" },
  { id: 20, text: "maut ki chunauti,", type: "death", section: "opening" },
  { id: 21, text: "ab baandhti nahi hai insaniyat ko.", type: "liminal", section: "opening" },
  { id: 22, text: "achanak arthi ka", type: "death", section: "opening" },
  { id: 23, text: "bhayanak bhaav", type: "death", section: "opening" },
  { id: 24, text: "chhuppi chetavni nahi,", type: "liminal", section: "opening" },
  { id: 25, text: "dhaaredaar dhokha nahi,", type: "death", section: "opening" },
  { id: 26, text: "ess elaaj ka faaidemand", type: "liminal", section: "opening" },
  { id: 27, text: "ghaav hai.", type: "liminal", section: "opening" },
  { id: 28, text: "Ik ijaazat,", type: "liminal", section: "acrostic" },
  { id: 29, text: "Jabardast jokhim,", type: "liminal", section: "acrostic" },
  { id: 30, text: "Kalpanaik kathputliya,", type: "liminal", section: "acrostic" },
  { id: 31, text: "Laashein Maine Nahi", type: "death", section: "acrostic" },
  { id: 32, text: "Option Qyu Reh Sakti.", type: "liminal", section: "acrostic" },
  { id: 33, text: "Tab Ulti,", type: "liminal", section: "acrostic" },
  { id: 34, text: "Vyakti-vyaktiya War,", type: "death", section: "acrostic" },
  { id: 35, text: "Xahir Yun Zehar", type: "death", section: "acrostic" },
  { id: 36, text: "talaashti hai.", type: "death", section: "acrostic" },
  { id: 37, text: "Agar zindagi aur maut,", type: "liminal", section: "question" },
  { id: 38, text: "dono,", type: "liminal", section: "question" },
  { id: 39, text: "ek doosre ke opening acts hai,", type: "liminal", section: "question" },
  { id: 40, text: "toh uske aage kya hai?", type: "liminal", section: "question" },
  { id: 41, text: "uske aage kaha jaaenge?", type: "liminal", section: "question" },
  { id: 42, text: "kya uske aage soch daiyra bhi chun paaegi?", type: "liminal", section: "question" },
  { id: 43, text: "na prashna", type: "liminal", section: "closing" },
  { id: 44, text: "na uttar", type: "liminal", section: "closing" },
  { id: 45, text: "na jeevan", type: "liminal", section: "closing" },
  { id: 46, text: "na naash", type: "liminal", section: "closing" },
  { id: 47, text: "na andhkaar", type: "liminal", section: "closing" },
  { id: 48, text: "aur na hi ugta savera,", type: "liminal", section: "closing" },
  { id: 49, text: "ye sab hai hi kal ka jhamela.", type: "liminal", section: "closing" },
  { id: 50, text: "mai baitha hu aaj,", type: "liminal", section: "closing" },
  { id: 51, text: "aur pichli baar,", type: "liminal", section: "closing" },
  { id: 52, text: "dono mei stag.", type: "liminal", section: "closing" },
  { id: 53, text: "ek roshni ki kiran ka intezaar kar,", type: "liminal", section: "closing" },
  { id: 54, text: "jeeti hui zindagi ke cfl ko", type: "liminal", section: "closing" },
  { id: 55, text: "sooraj maanlena,", type: "liminal", section: "closing" },
  { id: 56, text: "kab jaanleva ban lega.", type: "liminal", section: "closing" },
  { id: 57, text: "Tab na hi samay", type: "liminal", section: "closing" },
  { id: 58, text: "ki zaroorat,", type: "liminal", section: "closing" },
  { id: 59, text: "aur na hi gaermojoodgi.", type: "liminal", section: "closing" },
  { id: 60, text: "Par kamal ka rangmanch hai,", type: "liminal", section: "closing" },
  { id: 61, text: "zindagi aur maut ki jugalbandi", type: "liminal", section: "closing" },
  { id: 62, text: "jeevan aur vinaash ka judna,", type: "liminal", section: "closing" },
  { id: 63, text: "vikaas aur maut ka shaamil hona", type: "liminal", section: "closing" },
  { id: 64, text: "aaj ke kaaryakram mei likha hai,", type: "liminal", section: "closing" },
  { id: 65, text: "kya aaj zindagi ki hi jeet hui hai?", type: "liminal", section: "closing" },
];

export const acrosticLetters = ['I', 'J', 'K', 'L', 'O', 'T', 'V', 'X'];

export const acrosticMapping: Record<string, { line: string; question: string }> = {
  I: { line: "Ik ijaazat,", question: "What permission are you waiting for?" },
  J: { line: "Jabardast jokhim,", question: "What risk feels necessary today?" },
  K: { line: "Kalpanaik kathputliya,", question: "What puppet are you still holding?" },
  L: { line: "Laashein Maine Nahi", question: "What are you refusing to bury?" },
  O: { line: "Option Qyu Reh Sakti.", question: "What choice are you avoiding?" },
  T: { line: "Tab Ulti,", question: "When did you last reverse course?" },
  V: { line: "Vyakti-vyaktiya War,", question: "Who are you fighting that is you?" },
  X: { line: "Xahir Yun Zehar", question: "What poison have you named medicine?" },
};

export const kiranQuestions = [
  "toh uske aage kya hai?",
  "kya uske aage soch daiyra bhi chun paaegi?",
  "kab jaanleva ban lega.",
  "kya aaj zindagi ki hi jeet hui hai?",
];

export const stagLines = [
  "mai baitha hu aaj,",
  "aur pichli baar,",
  "dono mei stag.",
  "ek roshni ki kiran ka intezaar kar,",
  "jeeti hui zindagi ke cfl ko",
  "sooraj maanlena,",
  "kab jaanleva ban lega.",
];

export const programmeEvents = [
  { title: "sammelan", subtitle: "aaj maidan mein", type: "life" },
  { title: "kaaryakram", subtitle: "mela sampradaanit karta hai", type: "life" },
  { title: "rangmanch", subtitle: "zindagi ka", type: "life" },
  { title: "sankoch", subtitle: "mrityu ko mila", type: "death" },
  { title: "santushti", subtitle: "zindagi ko mila", type: "life" },
  { title: "ghaav", subtitle: "elaaj ka faaidamand", type: "liminal" },
  { title: "jhamela", subtitle: "kal ka", type: "liminal" },
  { title: "jugalbandi", subtitle: "zindagi aur maut ki", type: "liminal" },
];

/* Theme maps of India for kids: great rivers, mountains and ranges, and history sites.
   Coordinates are [lon, lat]. River courses are simplified: each line runs through real towns on
   the river, so the shape is right for learning but not survey-accurate. Heights are metres above
   sea level; dates are the commonly taught ones. */

export type LonLat = [number, number];

export interface River { id: string; name: string; colour: string; length: string; fact: string; path: LonLat[] }
export interface Peak { id: string; name: string; at: LonLat; height: number; range: string; fact: string }
export interface Range { id: string; name: string; at: LonLat }
export interface Site { id: string; name: string; at: LonLat; era: string; year: number; fact: string }

export const RIVERS: River[] = [
  { id: "ganga", name: "Ganga", colour: "#1e6fd9", length: "about 2,525 km", fact: "Starts at the Gangotri glacier and flows past Haridwar, Prayagraj, Varanasi and Patna to the Bay of Bengal.",
    path: [[78.94, 30.99], [78.27, 30.09], [78.16, 29.95], [79.0, 28.6], [80.33, 26.45], [81.85, 25.43], [83.01, 25.32], [85.14, 25.61], [86.98, 25.25], [87.92, 24.81], [88.36, 22.57], [88.05, 21.65]] },
  { id: "yamuna", name: "Yamuna", colour: "#3b8ff0", length: "about 1,376 km", fact: "Rises at Yamunotri, flows past Delhi, Mathura and Agra, and joins the Ganga at Prayagraj.",
    path: [[78.46, 31.01], [77.62, 30.44], [77.25, 28.61], [77.67, 27.49], [78.02, 27.18], [79.02, 26.78], [81.88, 25.42]] },
  { id: "brahmaputra", name: "Brahmaputra", colour: "#0f9d8a", length: "about 2,900 km (all countries)", fact: "Enters India in Arunachal Pradesh and flows through Assam past Guwahati. Majuli in this river is one of the world's biggest river islands.",
    path: [[95.2, 28.6], [95.33, 28.07], [94.91, 27.48], [94.25, 26.8], [92.8, 26.62], [91.75, 26.19], [89.97, 26.02]] },
  { id: "indus", name: "Indus (Sindhu)", colour: "#5a7bd8", length: "about 3,180 km (all countries)", fact: "Flows through Ladakh past Leh. India's name comes from this river.",
    path: [[79.45, 32.7], [78.65, 33.2], [77.58, 34.16], [76.35, 34.65]] },
  { id: "narmada", name: "Narmada", colour: "#7a5ce0", length: "about 1,312 km", fact: "Starts at Amarkantak and flows west, between the Vindhya and Satpura hills, into the Arabian Sea.",
    path: [[81.75, 22.67], [79.86, 23.13], [77.72, 22.75], [76.15, 22.24], [72.98, 21.7], [72.6, 21.63]] },
  { id: "tapti", name: "Tapti", colour: "#9a6ad8", length: "about 724 km", fact: "Another west-flowing river: it starts at Multai and meets the sea near Surat.",
    path: [[78.25, 21.77], [76.23, 21.31], [75.79, 21.05], [72.83, 21.17], [72.65, 21.07]] },
  { id: "mahanadi", name: "Mahanadi", colour: "#2a9df4", length: "about 858 km", fact: "The Hirakud Dam on the Mahanadi is one of the longest dams in the world.",
    path: [[81.9, 20.3], [81.88, 20.96], [83.87, 21.52], [83.97, 21.47], [85.88, 20.46], [86.67, 20.3]] },
  { id: "godavari", name: "Godavari", colour: "#1789c8", length: "about 1,465 km", fact: "India's longest river that starts and ends inside the country. People call it the Dakshin Ganga.",
    path: [[73.53, 19.93], [73.79, 20.0], [75.38, 19.48], [77.31, 19.15], [80.89, 17.67], [81.78, 17.0], [82.21, 16.73]] },
  { id: "krishna", name: "Krishna", colour: "#1c7bb8", length: "about 1,400 km", fact: "Starts near Mahabaleshwar and passes Srisailam, Nagarjuna Sagar and Vijayawada.",
    path: [[73.66, 17.92], [74.57, 16.85], [75.89, 16.33], [78.9, 16.08], [79.31, 16.57], [80.6, 16.51], [81.13, 15.97]] },
  { id: "kaveri", name: "Kaveri", colour: "#0aa0b8", length: "about 800 km", fact: "Starts at Talakaveri in Kodagu, falls at Hogenakkal, and feeds the rice fields of the Thanjavur delta.",
    path: [[75.49, 12.38], [75.96, 12.46], [76.68, 12.42], [77.78, 12.12], [77.8, 11.79], [77.72, 11.34], [78.69, 10.86], [79.38, 10.96], [79.86, 11.14]] },
];

export const PEAKS: Peak[] = [
  { id: "kangchenjunga", name: "Kangchenjunga", at: [88.15, 27.7], height: 8586, range: "Himalayas", fact: "India's highest mountain and the third highest in the world, on the Sikkim border." },
  { id: "nanda-devi", name: "Nanda Devi", at: [79.97, 30.38], height: 7816, range: "Himalayas", fact: "The highest peak that lies fully inside India, in Uttarakhand." },
  { id: "kamet", name: "Kamet", at: [79.59, 30.92], height: 7756, range: "Himalayas", fact: "A huge peak in the Garhwal Himalaya, near the Tibet border." },
  { id: "saramati", name: "Saramati", at: [95.03, 25.74], height: 3826, range: "Naga Hills", fact: "The highest peak of Nagaland, on the Myanmar border." },
  { id: "anamudi", name: "Anamudi", at: [77.06, 10.17], height: 2695, range: "Western Ghats", fact: "The highest peak in south India, in Kerala. Its name means 'elephant's forehead'." },
  { id: "doddabetta", name: "Doddabetta", at: [76.74, 11.4], height: 2637, range: "Nilgiris", fact: "The highest point of the Nilgiri hills, near Ooty in Tamil Nadu." },
  { id: "guru-shikhar", name: "Guru Shikhar", at: [72.78, 24.65], height: 1722, range: "Aravalli", fact: "The top of the Aravalli hills, at Mount Abu in Rajasthan. The Aravallis are among the oldest mountains on Earth." },
  { id: "kalsubai", name: "Kalsubai", at: [73.71, 19.6], height: 1646, range: "Western Ghats", fact: "Maharashtra's highest peak, in the Sahyadri hills." },
  { id: "mahendragiri", name: "Mahendragiri", at: [84.37, 18.97], height: 1501, range: "Eastern Ghats", fact: "One of the highest points of the Eastern Ghats, in Odisha." },
  { id: "dhupgarh", name: "Dhupgarh", at: [78.37, 22.45], height: 1350, range: "Satpura", fact: "The highest point of the Satpura range, near Pachmarhi in Madhya Pradesh." },
];

export const RANGES: Range[] = [
  { id: "himalayas", name: "Himalayas", at: [78.4, 31.4] },
  { id: "western-ghats", name: "Western Ghats", at: [74.9, 14.6] },
  { id: "eastern-ghats", name: "Eastern Ghats", at: [81.0, 17.2] },
  { id: "aravalli", name: "Aravalli", at: [74.3, 25.6] },
  { id: "vindhya", name: "Vindhya", at: [78.6, 23.8] },
  { id: "satpura", name: "Satpura", at: [75.9, 21.55] },
];

export const SITES: Site[] = [
  { id: "dholavira", name: "Dholavira", at: [70.21, 23.89], era: "Harappan (Indus Valley)", year: -3000, fact: "A planned Harappan city in Kutch with clever water tanks. A World Heritage Site." },
  { id: "lothal", name: "Lothal", at: [72.25, 22.52], era: "Harappan (Indus Valley)", year: -2400, fact: "Had one of the world's oldest known dockyards." },
  { id: "keezhadi", name: "Keezhadi", at: [78.18, 9.86], era: "Sangam age", year: -600, fact: "Digs near Madurai found an ancient Tamil town with brick houses and writing on pots." },
  { id: "sanchi", name: "Sanchi Stupa", at: [77.74, 23.48], era: "Mauryan", year: -250, fact: "The Great Stupa was first built in Emperor Ashoka's time." },
  { id: "ajanta", name: "Ajanta Caves", at: [75.7, 20.55], era: "Ancient", year: -200, fact: "Caves carved into a cliff, with paintings that are about 2,000 years old." },
  { id: "nalanda", name: "Nalanda", at: [85.44, 25.14], era: "Gupta and after", year: 427, fact: "One of the world's first great universities, with students from many countries." },
  { id: "mahabalipuram", name: "Mahabalipuram", at: [80.2, 12.62], era: "Pallava", year: 650, fact: "Pallava kings carved temples and huge rock reliefs by the sea." },
  { id: "thanjavur", name: "Brihadeeswarar Temple", at: [79.13, 10.78], era: "Chola", year: 1010, fact: "Built by Raja Raja Chola I; its tower is one of the tallest temple towers of its time." },
  { id: "qutub", name: "Qutub Minar", at: [77.19, 28.52], era: "Delhi Sultanate", year: 1199, fact: "A tall stone tower in Delhi, started in 1199." },
  { id: "konark", name: "Konark Sun Temple", at: [86.1, 19.89], era: "Eastern Ganga", year: 1250, fact: "Built like a giant stone chariot for the Sun god, with 24 carved wheels." },
  { id: "hampi", name: "Hampi", at: [76.46, 15.34], era: "Vijayanagara", year: 1336, fact: "Ruins of Vijayanagara, once one of the richest cities in the world." },
  { id: "fatehpur-sikri", name: "Fatehpur Sikri", at: [77.66, 27.09], era: "Mughal", year: 1571, fact: "A red sandstone city built by Emperor Akbar." },
  { id: "taj-mahal", name: "Taj Mahal", at: [78.04, 27.18], era: "Mughal", year: 1632, fact: "Built by Shah Jahan in memory of Mumtaz Mahal." },
  { id: "red-fort", name: "Red Fort", at: [77.24, 28.66], era: "Mughal", year: 1648, fact: "The Prime Minister raises the flag here every Independence Day." },
  { id: "sabarmati", name: "Sabarmati Ashram", at: [72.58, 23.06], era: "Freedom struggle", year: 1917, fact: "Mahatma Gandhi's home in Ahmedabad for many years." },
  { id: "jallianwala", name: "Jallianwala Bagh", at: [74.88, 31.62], era: "Freedom struggle", year: 1919, fact: "A garden in Amritsar where a terrible massacre happened in 1919." },
  { id: "dandi", name: "Dandi", at: [72.8, 20.89], era: "Freedom struggle", year: 1930, fact: "The end of Gandhi's Salt March, where he made salt from seawater." },
];

/** A year for kids: "3000 BCE", "1010 CE". */
export const yearLabel = (y: number) => (y < 0 ? `${-y} BCE` : `${y} CE`);

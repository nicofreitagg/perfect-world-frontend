// "What gives you hope?": Nico's reels with the people behind the six causes, without their title and end cards.
// The words are what each person says in the film. Files: /v2/video/hope-<cause>.mp4, /v2/img/hope-<cause>.webp.
export const HOPE: Record<string, { name: string; role?: string; says: string; note?: string }> = {
  'talk-about-it': { name: 'Theresa', says: 'Young people give me so much hope.', note: 'The film is in German.' },
  'one-world': { name: 'The team in Lviv', says: 'What motivates me is that spark in their eyes.', note: 'In Ukrainian, with English subtitles.' },
  'cool-down': { name: 'Jule Schnakenberg', role: 'Public Policy Advisor', says: 'What gives me hope is you, young people who still care.' },
  'endangered-oceans': { name: 'Hannah Ditzler', role: 'Research Associate and Dive Safety Officer', says: 'Seeing our outplants on the reef, and seeing them thrive.' },
  'wild-at-heart': { name: 'Thatayaone Motsentwa', role: 'Research Officer', says: 'The more people have learned and understand what conservation is, the more hope we have for the future.' },
  'rich-in-life': { name: 'Celine Bohr', role: 'Co-founder', says: 'I try to always walk around seeing the positive and the love rather than the negative.' },
}

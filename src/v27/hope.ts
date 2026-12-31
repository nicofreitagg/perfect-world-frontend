// "What gives you hope?": Nico's reels with the people behind the six causes, without their title and end cards.
// The words are what each person says in the film. Files: /v2/video/hope-<cause>.mp4.
// glow: two colours taken from the partner's own logo, for the gradient on the film's cover.
export const HOPE: Record<string, { name: string; from: string; glow: [string, string]; role?: string; says: string; note?: string }> = {
  'talk-about-it': { name: 'Theresa', from: 'Theresa', glow: ['#d7592b', '#ecb29d'], says: 'Young people give me so much hope.', note: 'The film is in German.' },
  'one-world': { name: 'The team in Lviv', from: 'the team in Lviv', glow: ['#fabe01', '#0072c3'], says: 'What motivates me is that spark in their eyes.', note: 'In Ukrainian, with English subtitles.' },
  'cool-down': { name: 'Jule Schnakenberg', from: 'Jule', glow: ['#678b18', '#c1cfa0'], role: 'Public Policy Advisor', says: 'What gives me hope is you, young people who still care.' },
  'endangered-oceans': { name: 'Hannah Ditzler', from: 'Hannah', glow: ['#01b9cf', '#a9e3ee'], role: 'Research Associate and Dive Safety Officer', says: 'Seeing our outplants on the reef, and seeing them thrive.' },
  'wild-at-heart': { name: 'Thatayaone Motsentwa', from: 'Thatayaone', glow: ['#1c8e1a', '#82bd7d'], role: 'Research Officer', says: 'The more people have learned and understand what conservation is, the more hope we have for the future.' },
  'rich-in-life': { name: 'Celine Bohr', from: 'Celine', glow: ['#f3a99c', '#fbd9d2'], role: 'Co-founder', says: 'I try to always walk around seeing the positive and the love rather than the negative.' },
}

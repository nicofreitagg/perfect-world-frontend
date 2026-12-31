// What the cause pages say in the 2027 look. Facts about the partners come from their own websites
// (checked 31 December 2026); German is in de27.json, keyed by the English text.
export interface CauseWords { does: string; why: string[]; us: string[]; them: string[] }

export const WORDS: Record<string, CauseWords> = {
  'talk-about-it': {
    does: 'Brings mental health into schools, so young people know how to talk about it and where to find help.',
    why: ["Most of us know someone who isn't okay. Often we find out late, because staying quiet is easier than the first sentence.", "Talking doesn't solve everything. But it's where help begins."],
    us: ['Talk About It is a conversation starter you can wear.', 'A fixed amount of every piece is donated to the Mental Health Initiative. It brings YAM, a programme about mental health, into schools, where 13 to 17 year olds learn to look out for themselves and for each other.'],
    them: ['A young team from Munich working for fewer suicides, less stigma and a generation that feels strong enough to ask for help.'],
  },
  'one-world': {
    does: 'Looks after vulnerable children in Ukraine, and the families who take them in.',
    why: ['War takes a lot from children. A home, a school, sometimes the people who looked after them.', 'What they need now is what every child needs: someone who stays.'],
    us: ["One World is our way of saying that we haven't forgotten them.", 'A fixed amount of every piece is donated to Care in Action, for children in Ukraine and the families who take them in.'],
    them: ["Care in Action has been by children's side in Ukraine for more than 25 years. Its staff and volunteers spend time with them, help with what is needed day to day, and support families who foster or had to leave their homes."],
  },
  'cool-down': {
    does: 'Restores forests in Mexico, Ghana and Spain, and helps young people stand up for their future.',
    why: ['The climate crisis can feel too big for one person. It probably is.', "But no forest was ever planted all at once. It starts with someone who puts the first tree in the ground."],
    us: ['Cool Down is for everyone who would rather plant something than give up.', 'A fixed amount of every piece is donated to Plant-for-the-Planet and helps bring forests back.'],
    them: ['It started with a nine-year-old and a single tree. Today Plant-for-the-Planet restores forests in Mexico, Ghana and Spain, and more than 100,000 children and young people have become Climate Justice Ambassadors.'],
  },
  'endangered-oceans': {
    does: "Helps coral reefs recover, and shares how it's done with people around the world.",
    why: ['Coral reefs are home to a quarter of all marine life. They are dying at an alarming rate, and most of us never see it happen.', 'Out of sight should not mean out of mind.'],
    us: ['Endangered Oceans brings a little of that world to the surface.', 'A fixed amount of every piece is donated to SECORE International and helps reefs grow back.'],
    them: ['SECORE raises young corals and helps them settle back on the reef. The team researches, trains others and shares the tools it develops, so that reefs can recover all over the world.'],
  },
  'wild-at-heart': {
    does: 'Studies elephants in Botswana, and works with the farmers who live alongside them.',
    why: ['Elephants are clever, social and deeply attached to their herd. But the space they need is shrinking.', 'Where their paths cross ours, both sides have something to lose.'],
    us: ['Wild at Heart is for the wild in all of us, and for the animals that still live it.', 'A fixed amount of every piece is donated to Elephants for Africa.'],
    them: ['Founded by Dr. Kate Evans, Elephants for Africa studies elephants, above all the males, who are easily overlooked. The team works with farmers so that people and elephants can share the land, and with children who will look after it one day.'],
  },
  'rich-in-life': {
    does: 'Supports children, teachers and families in remote villages around Paya, Colombia.',
    why: ['In the remote villages around Paya, school materials and medical care are hard to come by.', "How far you live from the next town shouldn't decide what you can become."],
    us: ['Rich in Life asks a question we keep asking ourselves: what do we really need?', 'A fixed amount of every piece is donated to Mission Positivity, for schools, teachers and families in Paya.'],
    them: ['Since 2023, Mission Positivity has been working closely with schools and families around Paya: with materials, health projects and volunteers.', 'In 2025 the team went back to film a documentary about one simple question. What does it really mean to be rich?'],
  },
}

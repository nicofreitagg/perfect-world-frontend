/* Real moments from the partners' own footage. Films are short, silent loops with a still of the same name. */
export type Moment = { says: string; film?: boolean }

export const MOMENTS: Record<string, [Moment, Moment]> = {
  'one-world': [{ says: 'Volunteers at the summer camp.', film: true }, { says: 'Yellow and blue beads, threaded together.' }],
  'cool-down': [{ says: 'One tree at a time.', film: true }, { says: 'Young trees on their way into the ground.', film: true }],
  'endangered-oceans': [{ says: 'Taking notes, underwater.', film: true }, { says: 'A reef full of life.', film: true }],
  'wild-at-heart': [{ says: 'A neighbour drops by.' }, { says: 'Part of the team in Botswana.' }],
  'rich-in-life': [{ says: 'A little help at school.', film: true }, { says: 'Time to talk.' }],
}

// StagePal's built-in plays: every scene with its location, a default backdrop
// (an id from stagepal-backdrops.js) and the characters in it, in order of
// appearance. Making a production from one copies these into the teacher's
// own scenes and roles, so they can edit freely; nothing here is ever written.
// Speaking parts are named; crowds are one role ("Citizens", "Servingmen") a
// teacher can co-cast or cut.
/* exported STAGE_PLAYS */

const STAGE_PLAYS = (() => {
  const play = (key, title, rows) => ({
    key, title,
    scenes: rows.map(([act, scene, location, backdrop, cast]) => ({ act, scene, location, backdrop, roles: cast.split('|') })),
  });

  const romeo = play('romeo-juliet', 'Romeo and Juliet', [
    [1, 1, 'Verona, a public place', 'street', 'Sampson|Gregory|Abram|Balthasar|Benvolio|Tybalt|Citizens|Capulet|Lady Capulet|Montague|Lady Montague|Prince Escalus|Romeo'],
    [1, 2, 'A street', 'street', 'Capulet|Paris|Peter (Servingman)|Benvolio|Romeo'],
    [1, 3, "A room in Capulet's house", 'hall', 'Lady Capulet|Nurse|Juliet|Servingman'],
    [1, 4, 'A street outside the Capulet feast', 'street', 'Romeo|Mercutio|Benvolio|Maskers and Torchbearers'],
    [1, 5, "A hall in Capulet's house", 'hall', 'Servingmen|Capulet|Cousin Capulet|Romeo|Tybalt|Lady Capulet|Juliet|Nurse|Benvolio|Guests and Maskers'],
    [2, 1, "A lane by the wall of Capulet's orchard", 'orchard', 'Romeo|Benvolio|Mercutio'],
    [2, 2, "Capulet's orchard", 'orchard', 'Romeo|Juliet|Nurse (offstage)'],
    [2, 3, "Friar Laurence's cell", 'cell', 'Friar Laurence|Romeo'],
    [2, 4, 'A street', 'street', 'Benvolio|Mercutio|Romeo|Nurse|Peter'],
    [2, 5, "Capulet's orchard", 'orchard', 'Juliet|Nurse|Peter'],
    [2, 6, "Friar Laurence's cell", 'cell', 'Friar Laurence|Romeo|Juliet'],
    [3, 1, 'A public place', 'street', 'Mercutio|Benvolio|Tybalt|Romeo|Petruchio|Citizen|Prince Escalus|Montague|Lady Montague|Capulet|Lady Capulet|Followers'],
    [3, 2, "Juliet's chamber", 'chamber', 'Juliet|Nurse'],
    [3, 3, "Friar Laurence's cell", 'cell', 'Friar Laurence|Romeo|Nurse'],
    [3, 4, "A room in Capulet's house", 'hall', 'Capulet|Lady Capulet|Paris'],
    [3, 5, "Juliet's chamber, at dawn", 'chamber', 'Romeo|Juliet|Nurse|Lady Capulet|Capulet'],
    [4, 1, "Friar Laurence's cell", 'cell', 'Friar Laurence|Paris|Juliet'],
    [4, 2, "A hall in Capulet's house", 'hall', 'Capulet|Lady Capulet|Nurse|Servingmen|Juliet'],
    [4, 3, "Juliet's chamber", 'chamber', 'Juliet|Nurse|Lady Capulet'],
    [4, 4, "A hall in Capulet's house", 'hall', 'Lady Capulet|Nurse|Capulet|Servingmen'],
    [4, 5, "Juliet's chamber", 'chamber', 'Nurse|Lady Capulet|Capulet|Friar Laurence|Paris|Peter|Musicians'],
    [5, 1, 'Mantua, a street', 'apothecary', 'Romeo|Balthasar|Apothecary'],
    [5, 2, "Friar Laurence's cell", 'cell', 'Friar John|Friar Laurence'],
    [5, 3, 'A churchyard; the Capulet tomb', 'tomb', 'Paris|Page|Romeo|Balthasar|Friar Laurence|Juliet|Watchmen|Prince Escalus|Capulet|Lady Capulet|Montague'],
  ]);

  const macbeth = play('macbeth', 'Macbeth', [
    [1, 1, 'A desert place', 'heath', 'First Witch|Second Witch|Third Witch'],
    [1, 2, 'A camp near Forres', 'heath', 'Duncan|Malcolm|Donalbain|Lennox|Captain|Ross|Angus'],
    [1, 3, 'A heath', 'heath', 'First Witch|Second Witch|Third Witch|Macbeth|Banquo|Ross|Angus'],
    [1, 4, 'Forres, the palace', 'hall', 'Duncan|Malcolm|Donalbain|Lennox|Macbeth|Banquo|Ross|Angus'],
    [1, 5, "Inverness, Macbeth's castle", 'hall', 'Lady Macbeth|Messenger|Macbeth'],
    [1, 6, "Before Macbeth's castle", 'hall', 'Duncan|Malcolm|Donalbain|Banquo|Lennox|Macduff|Ross|Angus|Lady Macbeth'],
    [1, 7, "Macbeth's castle", 'hall', 'Macbeth|Lady Macbeth'],
    [2, 1, 'Court of the castle, night', 'tomb', 'Banquo|Fleance|Macbeth|Servant'],
    [2, 2, 'Court of the castle', 'tomb', 'Lady Macbeth|Macbeth'],
    [2, 3, 'Court of the castle, morning', 'hall', 'Porter|Macduff|Lennox|Macbeth|Banquo|Lady Macbeth|Ross|Malcolm|Donalbain'],
    [2, 4, 'Outside the castle', 'heath', 'Ross|Old Man|Macduff'],
    [3, 1, 'Forres, the palace', 'hall', 'Banquo|Macbeth|Lady Macbeth|Lennox|Ross|Servant|First Murderer|Second Murderer'],
    [3, 2, 'The palace', 'chamber', 'Lady Macbeth|Servant|Macbeth'],
    [3, 3, 'A park near the palace', 'heath', 'First Murderer|Second Murderer|Third Murderer|Banquo|Fleance'],
    [3, 4, 'The banquet hall', 'hall', 'Macbeth|Lady Macbeth|Ross|Lennox|Lords|First Murderer|Ghost of Banquo'],
    [3, 5, 'A heath', 'heath', 'First Witch|Second Witch|Third Witch|Hecate'],
    [3, 6, 'Forres', 'hall', 'Lennox|A Lord'],
    [4, 1, 'A cavern, a boiling cauldron', 'heath', 'First Witch|Second Witch|Third Witch|Hecate|Macbeth|First Apparition|Second Apparition|Third Apparition|Lennox'],
    [4, 2, "Fife, Macduff's castle", 'chamber', 'Lady Macduff|Son|Ross|Messenger|Murderers'],
    [4, 3, "England, before the King's palace", 'blank', 'Malcolm|Macduff|Doctor|Ross'],
    [5, 1, "Dunsinane, a room in the castle", 'chamber', 'Doctor|Gentlewoman|Lady Macbeth'],
    [5, 2, 'The country near Dunsinane', 'heath', 'Menteith|Caithness|Angus|Lennox|Soldiers'],
    [5, 3, 'Dunsinane, a room in the castle', 'hall', 'Macbeth|Servant|Seyton|Doctor'],
    [5, 4, 'Country near Birnam Wood', 'heath', 'Malcolm|Siward|Young Siward|Macduff|Menteith|Caithness|Angus|Soldiers'],
    [5, 5, 'Dunsinane, within the castle', 'hall', 'Macbeth|Seyton|Soldiers|Messenger'],
    [5, 6, 'Dunsinane, before the castle', 'heath', 'Malcolm|Siward|Macduff|Army'],
    [5, 7, 'Another part of the field', 'heath', 'Macbeth|Young Siward|Macduff|Malcolm|Siward'],
    [5, 8, 'Another part of the field', 'heath', 'Macbeth|Macduff|Malcolm|Siward|Ross|Thanes and Soldiers'],
  ]);

  return { [romeo.key]: romeo, [macbeth.key]: macbeth };
})();

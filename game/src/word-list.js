// A hand-picked English word list for Relay Letters. Common words only, so a
// player thinks about the letter rule instead of vocabulary trivia.
const RAW = `
stone noise slice price spine snipe slope stove shove shine
lime time tile mile smile slate plate late gate grape shape
brick trick track tract crate grate bronze drone crone
cloud loud proud crowd drown crown frown brown clown bloom gloom
flame frame name game lame same came tame blaze gaze maze phase
river driver shiver liver quiver diver diner dinner inner
sugar rhyme thunder under blunder wonder wander water later
metal pedal medal tidal radial plain plane crane crate
train drain brain grain chain chair stair pair fair hair
reach teach each peach beach speech bleach
light night sight right tight might bright flight
smart start star art cart part chart heart
ocean motion notion potion lotion ocean
share square stare scare spare care
`.trim().split(/\s+/).map((w) => w.toLowerCase());

export const WORDS = Array.from(new Set(RAW)).filter((w) => w.length >= 3);

export const OPENERS = ['stone', 'cloud', 'flame', 'river', 'sugar', 'metal'];

export function isKnown(word) {
  return WORDS.includes(word);
}

function getRandomEvents() {
  const roll = Math.random() * 100;

  return {
    alienMoment: roll < 2,
    elvishMoment: roll >= 2 && roll < 3,
    conflictMention: Math.random() * 100 < 5
  };
}

module.exports = { getRandomEvents };

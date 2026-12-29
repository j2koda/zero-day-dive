export function newRun() {
  return {
    questionNumber: 1,
    score: 0,
    simpleCount: 0,
    hardMode: false,
    status: 'playing'
  };
}

const MAX_SIMPLE = 3;
const SIMPLE_BELOW = 31;
export const LAST_QUESTION = 7;
const GET_OUT_PENALTY = 50;
export function getTier(points) {
  if (points === 0) return null;
  if (points < SIMPLE_BELOW) return 'simple';
    if (points <= 55) return 'student';
  if (points <= 80) return 'engineer';
  return 'hacker';
}
// points: 0 = wrong or out of time, 10 = very common, 100 = very rare
export function answer(run, points) {
  
  // Rule 1: add the points
 run.score += points;
 // Rule 2: count simple answers
 const simple = points > 0 && points < SIMPLE_BELOW;
 if (simple){
  run.simpleCount += 1;
 }
  if (run.questionNumber === 1 && (simple || points === 0))
        { run.hardMode = true;
  }
  if (run.simpleCount > MAX_SIMPLE)
    { run.status = 'caught';
  }
  if (run.questionNumber === LAST_QUESTION && points === 0)
    { run.status = 'caught';
      run.score -= GET_OUT_PENALTY;
  }
  run.score = Math.max(0, run.score);
 if (run.status === 'playing') {
  if (run.questionNumber === LAST_QUESTION && points > 0) {
    run.status = 'escaped';
  } else {
    run.questionNumber += 1;
  }
}
}
   const MIN_ANSWERS = 50;

export function rarityPoints(startPoints, counts, name) {
  let total = 0;
  for (const row of counts) total += row.times;
  if (total < MIN_ANSWERS) return startPoints;

  const top = counts[0].times;
  const times = counts.find((row) => row.answer === name)?.times ?? 0;
  return Math.round(100 - 90 * (times / top));
}
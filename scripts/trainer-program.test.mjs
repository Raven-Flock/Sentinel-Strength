import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const program = JSON.parse(
  readFileSync(new URL("../src/data/trainer-program.json", import.meta.url), "utf8"),
);

function days(block) {
  return block.weeks.flatMap((week) => week.days);
}

test("My Trainer has the home block (4 weeks) followed by the 8-week block", () => {
  assert.equal(program.id, "my-trainer");
  assert.deepEqual(
    program.blocks.map((block) => block.id),
    ["home-block", "eight-week"],
  );
  assert.deepEqual(
    program.blocks[0].weeks.map((week) => week.week),
    [1, 2, 3, 4],
  );
  assert.deepEqual(
    program.blocks[1].weeks.map((week) => week.week),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
});

test("counts match the trainer's spreadsheets", () => {
  const [home, eight] = program.blocks;
  assert.equal(days(home).length, 8);
  assert.equal(days(eight).length, 16);
  assert.equal(days(home).flatMap((day) => day.exercises).length, 64);
  assert.equal(days(eight).flatMap((day) => day.exercises).length, 136);
  for (const block of program.blocks) {
    for (const week of block.weeks) {
      assert.deepEqual(
        week.days.map((day) => day.day),
        [1, 2],
        `${block.id} week ${week.week}`,
      );
    }
  }
});

test("ids are unique and follow the stable pattern", () => {
  const ids = new Set();
  for (const block of program.blocks) {
    for (const week of block.weeks) {
      for (const day of week.days) {
        assert.equal(day.id, `${block.id}-w${week.week}-d${day.day}`);
        assert.ok(!ids.has(day.id), day.id);
        ids.add(day.id);
        day.exercises.forEach((exercise, index) => {
          assert.equal(exercise.order, index + 1);
          assert.equal(exercise.id, `${day.id}-e${String(index + 1).padStart(2, "0")}`);
          assert.ok(!ids.has(exercise.id), exercise.id);
          ids.add(exercise.id);
        });
      }
    }
  }
});

test("every exercise keeps the trainer's sets and reps, and demo links are https", () => {
  for (const block of program.blocks) {
    for (const day of days(block)) {
      for (const exercise of day.exercises) {
        assert.equal(typeof exercise.sets, "number", exercise.id);
        assert.ok(exercise.reps && exercise.reps.length > 0, exercise.id);
        assert.ok(exercise.name && exercise.originalName, exercise.id);
        if (exercise.videoUrl)
          assert.match(exercise.videoUrl, /^https:\/\/(youtu\.be|youtube\.com)\//);
      }
    }
  }
});

test("spelling fixes keep the original text", () => {
  const all = program.blocks.flatMap((block) => days(block)).flatMap((day) => day.exercises);
  const calf = all.find((exercise) => exercise.originalName === "Calve Raises");
  assert.equal(calf.name, "Calf Raises");
  const pigeon = all.find((exercise) => exercise.originalName === "Piegon Pose");
  assert.equal(pigeon.name, "Pigeon Pose");
  const rows = all.find((exercise) => exercise.originalName === "High Rows/Reistance Band");
  assert.equal(rows.name, "High Rows/Resistance Band");
  for (const exercise of all) {
    assert.doesNotMatch(exercise.name, /Calve|Reistance|Piegon|Brideg/);
  }
});

test("sample rows match the sheets exactly", () => {
  const home = program.blocks[0];
  const w1d1 = home.weeks[0].days[0].exercises;
  assert.equal(w1d1[0].name, "Wall Angels");
  assert.equal(w1d1[0].sets, 2);
  assert.equal(w1d1[0].reps, "15");
  assert.equal(w1d1[0].videoUrl, "https://youtu.be/mlstZw2dTHU?si=NG2zl5DgMeHtbKr4");
  assert.equal(w1d1[5].reps, "12-15");
  assert.equal(w1d1[6].notes, "Do the calf raises from three directions");
  assert.equal(w1d1[6].originalNotes, "Do the calve raises from three directions");

  const eight = program.blocks[1];
  const w8d2 = eight.weeks[7].days[1].exercises;
  assert.equal(w8d2.length, 8);
  assert.equal(w8d2[6].name, "Mountain Climbers");
  assert.equal(w8d2[6].notes, "1,2,3,1 count");
  assert.equal(w8d2[7].name, "Stair Master Machine");
  assert.equal(w8d2[7].reps, "15 mins");
});

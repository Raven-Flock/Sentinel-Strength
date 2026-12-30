# My Trainer program data

`src/data/trainer-program.json` holds Sean's personal-trainer routine, transcribed from the two
spreadsheets he shared on Dec 28, 2026. The app reads it through `src/data/trainer-program.ts`.

## Layout

- `blocks[]`: parts of the program, shown in order.
  - `home-block`: weeks 1–4, 2 days a week, location Home (first spreadsheet).
  - `eight-week`: weeks 1–8, 2 days a week (second spreadsheet, titled "8-Week").
- Each block has `weeks[]`, each week has `days[]`, each day has `exercises[]` in the trainer's order.
- Exercise fields:
  - `id`: stable key `<block>-w<week>-d<day>-e<NN>`. Progress is stored against these ids, so never renumber existing ids.
  - `name`: display name (obvious spelling fixes applied). `originalName`: the trainer's exact text.
  - `category`: the trainer's "Type" column when given (Super Set, Push, Pull, Core, Mobility, Fascia, Cardio, Static Stretch, Compound).
  - `sets`, `reps` (string; may be a range or a time such as "2 mins"), `weight`, `tempo`, `rest`.
  - `notes` / `originalNotes`: written notes. `videoUrl`: demo link when the trainer gave one.
  - `sourceRow`: row in the source spreadsheet.

## Adding future workouts (trainer bots)

1. Append a new block to `blocks[]` with a new `id` (for example `trainer-bots-1`), its own weeks and days,
   and ids that follow the same pattern. Do not edit or renumber existing blocks.
2. Open a pull request. Nothing merges without Sean's own words.
3. Progress already saved on Sean's phone is kept: new days simply start unchecked. If Sean had marked the
   program complete, the app notices the new unchecked days and lists them as the next work instead of
   showing the completion note.

## Where completion lives

Progress is saved only on Sean's phone, in `localStorage` key `sentinel-strength-v1` (zustand persist), under
`state.trainer`:

```json
{
  "exercises": { "home-block-w1-d1-e01": true },
  "days": { "home-block-w1-d1": true },
  "completedAt": null
}
```

- `exercises`: exercise ids Sean checked off.
- `days`: day ids Sean marked done.
- `completedAt`: epoch milliseconds when Sean tapped "Mark program complete", otherwise `null`.

There is no account or server copy, so bots cannot read this state remotely. Sean (or someone he asks) confirms
completion; the app shows the completion note once every day is marked done and he taps "Mark program complete".

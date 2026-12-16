# Eco Quest Malta

A bilingual Year 6 social studies adventure about buying less packaging, reusing containers and separating waste in Malta.

## Play offline

Download [index.html](index.html) with the GitHub **Download raw file** button and open it in a modern browser. All artwork, type, sound effects and English dialogue are included. The game works without a server or internet connection. Only the optional source links need internet access.

Choose **EN** or **MT** from the globe menu. Select **Play** to choose any of the three mini-games. Each has its own save, score and report. Use the same anonymous player code across games if your teacher wants to compare your results. A blank field generates a code.

| Mission | Tasks | Learning focus |
| --- | ---: | --- |
| Rabat market | 5 | Walk between three stalls, collect oranges, compare packaging, buy the right amount and carry peel to the correct collection point. |
| Upper Barrakka Gardens | 5 | Compare lunch boxes over time, calculate savings, reuse a jar and sort lunch waste. |
| Marsaxlokk harbour | 8 | Steer a luzzu, collect items and sort them by material and condition. |

### Market controls

[Watch the market and harbour mini-games](market-preview.mp4) in a short silent gameplay recording.

- Choose Lea or Sam to carry the basket for the entire game. Three stallholders serve the market. Your friend waits at the side. Select **Ask**, then **What do you think?** to hear a suggestion. Select **Thanks!** to return to shopping.
- Tap the street to walk, hold **← / →** or **A / D**, or use the numbered stops to inspect the stalls. Walking costs no points.
- Tap a product or its sign to walk over and collect it. You can also use **Pick up** or **Space** at the highlighted stall. With a keyboard, Tab and Enter activate individual controls.
- Find the loose fruit first. Collect an orange from each of the three stalls to complete one scored task. Check marks show the stalls already visited.
- Pick up the peel and take it to a collection point. Choose **Sort** or tap a destination. Use the same waste separation rules as at the picnic and harbour.

### Picnic Patrol

![Lea and Sam discussing how to reuse a jam jar at Upper Barrakka Gardens](picnic-preview.jpg)

[Watch the 22-second silent preview](picnic-preview.mp4). Lea and Sam move their hands as they talk. Every ten seconds of active play, one makes a larger movement, such as swinging a leg or shifting weight. Pausing freezes the action. The device’s reduced-motion setting keeps the figures still.

Lea stands with her lunch box and Sam sits on the picnic table. Enter an optional player code and tap **Let’s have a picnic!** One character asks a question. Choose what the other character says from the list in their speech bubble. For bread and milk cartons, select a collection from the list. **Hint** gives a clue and records that help was requested.

[Listen to Lea and Sam discuss the jam jar](picnic-voices.mp3). Lea has a female British English voice and Sam has a male British English voice. The game plays the same recordings on every device. No voice packs or microphone are needed.

With English and sound enabled, the character asks the question aloud and waits. The list stays silent. The other character speaks only your chosen reply, then the first character gives feedback. If you need another try, choose again from the remaining replies. **Replay** repeats the question and any clue while you choose, or the completed exchange after a correct answer. The speaker at the top mutes or restores sound. All five tasks work without speech. Maltese is text only.

### Harbour controls

At sea, Lea and Sam ride together. You see the luzzu from behind.

- The boat cruises forward. Hold **↑** to accelerate, **↓** to brake, and **← / →** to turn. On a touch screen, hold the matching on-screen arrows. With reduced motion enabled, use **↑** to move forward.
- Tap any floating item or press **Space** or **Collect** to take the highlighted one. If you sail past an item, it will reappear ahead. Only your selections count.
- Inspect the enlarged picture, then drag it to its destination or tap the correct collection. Tab and Enter also work. Each of the eight items is scored once.

Use **Pause** or **Escape** to exit and save. With local storage enabled, the browser remembers one unfinished attempt per mini-game. Open the same file in the same browser and choose that game to resume. Older unfinished full adventures can also be completed from the game menu.

## Classroom assessment

1. Ask pairs what they would throw away after eating an orange or drinking bottled juice. Invite them to predict how many containers a school week could use.
2. Assign short anonymous codes to pupils. Each correct first answer earns 10 points, up to 50 points at the market, 50 at the picnic and 80 at the harbour. A mistake breaks the streak and the pupil corrects it before moving on. Asking the character for a hint is recorded separately and costs no points. The general sorting guide is available from Pause.
3. Pupils receive one star for completing the game, two at 60% first-try accuracy and three at 85%. They can review answers, print a report and retry missed questions without changing the assessed result.
4. On shared devices, open **Teacher** to see completed games. Across devices, pupils choose **Save report** and give the JSON file to the teacher using the school's usual file-sharing method. Select **Teacher → Import reports** and choose one or more files. Duplicate game IDs and malformed files are skipped. A saved game can also be downloaded again from its entry in the dashboard.
5. The dashboard groups results by mission and highlights frequently missed questions. Each game counts separately. The missed-question count includes only games that covered that question. The teacher can import completed mini-game reports or earlier full 18-task reports. **Export CSV** gives one row per item with first choice, expected answer, number of attempts and hints. For a final check, ask for two ways to reduce waste when shopping, two benefits of reusing a lunch box, and separate destinations for a jar and its lid.

Results are stored in the browser. Anyone with access to that browser can view or clear them. Use anonymous codes only. No account, analytics, external database or automatic transfer is involved. Keep a copy of reports before clearing browser data or changing devices. Private browsing and some local file configurations can limit persistence. These reports support formative assessment and can be edited by someone with the file.

## Sources and design

- [Year 6 worksheet Ċ6.3.2, Immorru nixtru](https://primarysocialstudies.skola.edu.mt/wp-content/uploads/2019/06/C632-prodotti-li-jiggeneraw-skart.pdf) informs the fruit, juice, lunch and shopping scenarios. The prices and game questions are original teaching examples.
- [WasteServ Malta’s separation guide](https://www.wsm.com.mt/en/newguide) informs the grey or green bag, white bag, black bag, separate glass collection and electronic waste tasks. Check the guide for changes before future lessons.
- [Avventura bir-Rota](https://joemicallef.com/roti/) inspired the chapter structure, movement and practice loop. Eco Quest Malta uses an original story, characters, artwork and code.
- [Artwork prompts](ARTWORK.md) describe the embedded illustrations. The [Nunito typeface](https://github.com/google/fonts/tree/main/ofl/nunito) is embedded with its SIL Open Font License.
- The 45 English dialogue clips were generated locally with [Kokoro](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX) using `bf_emma` for Lea and `bm_fable` for Sam. The game uses each character's name and English caption to find the corresponding MP3. Mouth movements follow the volume of the recording.

## Verification

With Node.js, Playwright and Google Chrome available, run `node tests/journey.cjs` from the repository root. This development check plays both languages in offline browser contexts, tests touch and keyboard controls, confirms scores, downloads and reimports reports, and writes temporary screenshots and a print sample to the ignored `tmp` directory. No development tools are needed to play.

Run `node tests/market.cjs` to check the animated walk, keyboard movement, tap-to-walk, pickup, pause during a reach and on-screen controls at five sizes.

Run `node tests/harbour.cjs` to check arrow steering, manual collection, pause, five display sizes and resuming a selected item.

Run `node tests/picnic.cjs` to check the silent reply list, selected answers, offline English playback, mute, replay, saved hints, practice and the text fallback. Run `node tests/picnic-voices.cjs` to check every character and caption against the embedded recordings and decode all 45 clips.

Run `node tests/picnic-motion.cjs` to check gestures for both speakers, the ten-second movement interval across questions, pause and reduced motion.

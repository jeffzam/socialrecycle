# Eco Quest Malta

A bilingual Year 6 social studies adventure about buying less packaging, reusing containers and separating waste in Malta.

## Play offline

Download [index.html](index.html) with the GitHub **Download raw file** button and open it in a modern browser. All artwork, type and sound are included. The game works without a server or internet connection. Only the optional source links need internet access.

Choose **EN** or **MT** from the globe menu. Tap either character to meet them or select **Play** to start. Choose Lea or Sam and use an anonymous player code. A blank field generates a code.

| Mission | Tasks | Learning focus |
| --- | ---: | --- |
| Rabat market | 5 | Walk between three stalls, collect oranges, compare packaging, buy the right amount and carry peel to the correct collection point. |
| Upper Barrakka Gardens | 5 | Compare lunch boxes over time, calculate savings, reuse a jar and sort lunch waste. |
| Marsaxlokk harbour | 8 | Steer a luzzu, collect items and sort them by material and condition. |

### Market controls

[Watch Lea and Sam shop in Rabat](market-preview.mp4) in a short silent gameplay recording.

- Lea and Sam take turns leading. The character carrying the basket picks up the item. The other character offers hints.
- Tap the street to walk, hold **← / →** or **A / D**, or use the numbered stops to inspect the stalls. Walking costs no points.
- Tap a product or its sign to walk over and collect it. You can also use **Pick up** or **Space** at the highlighted stall. With a keyboard, Tab and Enter activate individual controls.
- Find the loose fruit first. Collect an orange from each of the three stalls to complete one scored task. Check marks show the stalls already visited.
- Pick up the peel and take it to a collection point. Choose **Sort** or tap a destination. Use the same waste separation rules as at the picnic and harbour.

At the picnic and harbour, tap the answers or use Tab and Enter. Sorting also supports dragging. At the harbour, use the left and right arrow keys, the on-screen arrows or tap an item. Pause with the pause button or Escape. A browser with local storage enabled remembers one unfinished adventure. Keep using the same browser and file location to resume.

## Classroom assessment

1. Ask pairs what they would throw away after eating an orange or drinking bottled juice. Invite them to predict how many containers a school week could use.
2. Assign short anonymous codes to pupils. Each correct first answer earns 10 points, up to 180. A mistake breaks the streak and the pupil corrects it before moving on. Asking the character for a hint is recorded separately and costs no points. The general sorting guide is available from Pause.
3. Pupils receive one star for completing the game, two at 60% first-try accuracy and three at 85%. They can review answers, print a report and retry missed questions without changing the assessed result.
4. On shared devices, open **Teacher** to see completed games. Across devices, pupils choose **Save report** and give the JSON file to the teacher using the school's usual file-sharing method. Select **Teacher → Import reports** and choose one or more files. Duplicate game IDs and malformed files are skipped. A saved game can also be downloaded again from its entry in the dashboard.
5. The dashboard groups results by mission and highlights frequently missed questions. Each game counts separately. **Export CSV** gives one row per item with first choice, expected answer, number of attempts and hints. For a final check, ask for two ways to reduce waste when shopping, two benefits of reusing a lunch box, and separate destinations for a jar and its lid.

Results are stored in the browser. Anyone with access to that browser can view or clear them. Use anonymous codes only. No account, analytics, external database or automatic transfer is involved. Keep a copy of reports before clearing browser data or changing devices. Private browsing and some local file configurations can limit persistence. These reports support formative assessment and can be edited by someone with the file.

## Sources and design

- [Year 6 worksheet Ċ6.3.2, Immorru nixtru](https://primarysocialstudies.skola.edu.mt/wp-content/uploads/2019/06/C632-prodotti-li-jiggeneraw-skart.pdf) informs the fruit, juice, lunch and shopping scenarios. The prices and game questions are original teaching examples.
- [WasteServ Malta’s separation guide](https://www.wsm.com.mt/en/newguide) informs the grey or green bag, white bag, black bag, separate glass collection and electronic waste tasks. Check the guide for changes before future lessons.
- [Avventura bir-Rota](https://joemicallef.com/roti/) inspired the chapter structure, movement and practice loop. Eco Quest Malta uses an original story, characters, artwork and code.
- [Artwork prompts](ARTWORK.md) describe the embedded illustrations. The [Nunito typeface](https://github.com/google/fonts/tree/main/ofl/nunito) is embedded with its SIL Open Font License.

## Verification

With Node.js, Playwright and Google Chrome available, run `node tests/journey.cjs` from the repository root. This development check plays both languages in offline browser contexts, tests touch and keyboard controls, confirms scores, downloads and reimports reports, and writes temporary screenshots and a print sample to the ignored `tmp` directory. No development tools are needed to play.

Run `node tests/market.cjs` to check the animated walk, keyboard movement, tap-to-walk, pickup, pause during a reach and on-screen controls at five sizes.

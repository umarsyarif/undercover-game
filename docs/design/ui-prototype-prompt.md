# Prototype prompt: Undercover, pastel neo-brutalism

For a design tool (Figma Make, Google Stitch or similar). Paste Prompt 1 first and check
the style before continuing, then paste Prompts 2 to 4 in the same project.

Do not attach screenshots of the current app: the tool will copy the old layout.

---

## Prompt 1: foundation and the core moment

```text
Design a mobile web app called "Undercover", an Indonesian party word game for 3–20 friends sharing ONE phone in the same room. Frame: 390×844. All visible text is in Indonesian; use the copy I give you exactly.

HOW IT WORKS
Each player privately gets a secret word. Most are Civilian (same word), a few are Undercover (a similar word), and sometimes there is a Mr. White (no word). Players describe their word aloud, then vote someone out. The phone is passed around, so privacy and "whose turn is it?" matter more than anything else. People read it at arm's length, in dim rooms, while laughing.

STYLE: neo-brutalism with soft pastels
Friendly and bold, like a well-made board game box. Flat colour, thick dark outlines, hard offset shadows, very large type. No gradients, no blur, no glass, no soft shadows, no transparency for disabled or inactive items.

Colours
- Ink #1F1A2E: all text, outlines, shadows, icons. Never use pure black.
- Muted text #574F6B. Error text #A3123A.
- Cream #FFF8EC: default background. Paper #FFFFFF: panels.
- Pastels: Mint #B8EBD0, Lavender #D3C7FF, Butter #FFE58F, Peach #FFCBA8, Rose #FFB8C6, Sky #B5DEFF. Stone #E4DED2 is for disabled and eliminated.
- Text on a pastel is always Ink. Never white text on a pastel, never pastel text.

Colour rules
- One pastel owns each phase and fills the top area: Setup = Lavender, Dealing words = Butter, Describe = Sky, Vote = Peach, Mr. White's guess = Rose, Results = Mint. The rest of the screen stays Cream and Paper.
- Player mascots are the only other place pastels appear.
- Roles are NEVER shown by pastel colour, because a mascot's colour must not look like a clue. Role badges are: Civilian = Stone with a shield icon, Undercover = Ink fill with white text and a crossed-out eye icon, Mr. White = Paper with a dashed outline and a question mark icon. Always icon plus label.

Shape
- Outline 3px Ink on buttons, cards and panels; 2px on small chips.
- Radius: 16 panels, 12 buttons and inputs, full for chips.
- Hard shadow, no blur, Ink: 4px right and 4px down.
- ONLY things you can tap have a shadow. Static panels have an outline and no shadow. This is how people tell what is tappable.
- Pressed: the element moves 4px right and down and its shadow disappears.
- Selected: 5px outline plus a check badge. Disabled: Stone fill, no shadow, muted text.
- Keyboard focus: 3px Ink ring with a 3px gap.

Type
- Display: Bricolage Grotesque ExtraBold. Body: Figtree.
- Secret word 56, screen title 36, section 22, body 18, smallest 14. Sentence case, no all-caps paragraphs.

Layout
- 20px side margins, 8px spacing grid. Touch targets at least 48×48.
- One main action per screen: full width, 56px tall, in a solid Cream bar pinned to the bottom with a 3px Ink line above it. Content never hides behind it.
- The main button is Ink with white text. Secondary buttons are Paper with an outline.

Mascots
Each player gets a face made only from basic geometry: a body shape (circle, rounded square, triangle, flower), one pastel, simple Ink eyes and mouth, 3px outline. 4 shapes × 6 pastels = 24 unique combinations, enough for 20 players. A mascot is assigned by player number and never hints at a role. Expressions: neutral, talking, suspicious, eliminated (X eyes, Stone colour), winner. No hats, weapons, detective clichés, 3D or emoji.

MAKE THESE FIRST
A. A style sheet: colours, type, buttons (default, pressed, disabled, focus), chip, input, stepper, role badges, a player card (default, selected, eliminated), and 6 mascots with their expressions.

B. The secret word screen, in 3 states. This is the hero moment of the game.
Top area Butter. Title "Umar, ini kata rahasiamu". Subtitle "Pastikan tidak ada yang mengintip."
  1. Hidden: one huge tappable card with a mascot covering its eyes and "Tahan untuk melihat". Below it, a text button "Ketuk untuk melihat saja" for people who cannot hold. Main button "Sudah, sembunyikan" is disabled.
  2. Held: the card is pressed in and shows "Kucing" at 56px. Under it: "Lepas untuk menyembunyikan".
  3. Seen: hidden again, main button enabled.
  Mr. White sees the SAME card, same colour and same layout, with "Kamu Mr. White" and "Kamu tidak punya kata. Pura-pura saja!" From across the table it must look identical to the others.
  Never tell an Undercover player that they are Undercover. They only see a word.
```

## Prompt 2: setup and dealing

```text
Keep exactly the same style, components and copy rules. Add these screens.

1. Setup (Lavender). Large logo "Undercover". Panel "Jumlah pemain" with a big number, − and + buttons and a slider, range 3–20. Panel "Peran" with three rows, each a role badge and a count: Civilian (calculated, no buttons), Undercover and Mr. White (− and +). Keep − and + always visible in the same place and show them disabled at the limit; never hide them. A tappable chip "12 kata tersedia". Main button "Mulai". Help button top right.
   Also show the invalid state, next to the roles: "Civilian harus lebih banyak dari Undercover dan Mr. White."

2. Get words, a bottom sheet with 5 states:
   - First time: "Belum ada kata" / "Ambil pasangan kata dari AI untuk mulai bermain." with a 1–20 stepper starting at 5 and button "Ambil kata".
   - All used: "Semua kata sudah dipakai" / "20 dari 20 pasangan" with buttons "Ambil kata baru" and "Pakai ulang kata lama".
   - Loading: "Mengambil kata…" with a small mascot animation. It can take up to a minute, so it must feel alive.
   - Error: "Layanan AI sedang sibuk. Coba lagi sebentar lagi." with "Coba lagi".
   - Partly added: "2 kata sudah ada, 3 ditambahkan."

3. Pass the phone, full screen in Butter: "Oper HP ke Sari", her mascot very large, main button "Saya Sari". When the name is not known yet: "Oper HP ke pemain 2" and "Saya siap". It must hide everything from the previous player.

4. Pick a card (Butter): "Pemain 2, pilih kartu" with progress "2 dari 5". Face-down cards with a bold geometric pattern; taken cards show the owner's mascot and name. 2 columns for up to 6 players, 3 columns for more. Show 5 players and 12 players. Secondary button "Ganti pasangan kata".

5. Enter name (Butter): label "Siapa namamu?", input, button "Lihat kata". Show the keyboard open with the button still visible. Error: "Nama ini sudah dipakai. Coba yang lain."

6. Everyone is ready: "Semua sudah dapat kata!" with all mascots together, button "Mulai deskripsi".
```

## Prompt 3: playing and results

```text
Keep exactly the same style, components and copy rules. Add these screens.

1. Describe (Sky): title "Waktunya deskripsi", subtitle "Beri petunjuk tanpa menyebut katamu." Chips "Ronde 1" and "Sisa: 1 Undercover, 1 Mr. White". The first speaker is large: mascot, "Umar mulai duluan". Below it a numbered vertical list of the others in speaking order. These rows are not tappable, so no shadow. Main button "Lanjut ke voting". Show 5 and 12 players.

2. Vote (Peach): title "Siapa yang mencurigakan?", subtitle "Hitungan ketiga, tunjuk bersamaan!" Grid of player cards, 2 columns up to 6 players, 3 columns for more. Eliminated players are Stone with X eyes and the label "Keluar", placed last and not tappable. Main button is disabled with "Pilih satu pemain", then becomes "Keluarkan Sari". Show nothing selected, one selected, and 12 players with 3 eliminated.

3. Confirm, a bottom sheet: "Keluarkan Sari?" / "Ini tidak bisa dibatalkan." Buttons "Ya, keluarkan" and "Batal".

4. Role reveal, full screen and dramatic: her mascot with a large tilted role badge like a rubber stamp. "Sari adalah Civilian". Make a version for each role. Button "Lanjut ke ronde 2"; for Mr. White the button is "Kesempatan terakhir".

5. Mr. White's guess (Rose): "Budi, tebak kata Civilian" / "Tebakan benar langsung menang." Input and button "Tebak". Then a wrong result: "Tebakan salah!" and "Lanjut". Do NOT reveal the correct word there, because the game may continue.

6. Results (Mint): the winner first, very large, with winner mascots: "Civilian menang!", "Undercover menang!" or "Mr. White menang!". Then the two words side by side, labelled Civilian and Undercover. Then all players with role badges, winners first, eliminated ones in Stone. Main button "Main lagi" with the note "Pemain sama, kata baru". Secondary "Ubah pemain". Show 5 and 12 players. No "Game over" pop-up before this screen.
```

## Prompt 4: supporting screens and check

```text
Keep exactly the same style, components and copy rules. Add:

1. Rules sheet "Cara main", opened from the help button on every screen: three short steps with mascots (Lihat kata, Beri petunjuk, Voting), the three roles, and how each side wins:
   - Civilian menang jika semua Undercover dan Mr. White keluar.
   - Undercover menang jika bertahan sampai Civilian tinggal satu.
   - Mr. White menang jika menebak kata Civilian saat dikeluarkan, atau bertahan sampai akhir tanpa Undercover tersisa.
2. Leave game sheet: "Keluar dari permainan?" / "Semua kartu dan ronde akan hilang." Main button "Lanjut main", secondary "Keluar" with error-colour text.
3. Change words sheet: "Ganti pasangan kata?" / "Semua pemain harus melihat kata lagi." Buttons "Ganti kata" and "Batal".
4. Error screen: "Ada yang rusak" / "Coba lagi atau muat ulang halaman." Buttons "Coba lagi" and "Muat ulang".
5. Desktop 1280×800 for Setup, Vote and Results: the same column centred, at most 560px wide; the vote grid may grow to 5 columns and 880px. Do not stretch the phone layout.

Connect the screens into a clickable flow: Setup → Get words → Pass the phone → Pick a card → Enter name → Secret word → (repeat) → Everyone is ready → Describe → Vote → Confirm → Role reveal → next round or Results.

Motion: 100–200ms, snappy, no floating or bouncing loops except the loading mascot. The role stamp may slam in once. Provide a no-motion version.

Before you finish, check every screen and fix what fails:
- Only tappable things have a shadow.
- One phase pastel per screen, plus mascots.
- No role is hinted at before the Role reveal screen.
- The long name "Muhammad Alfarizi" fits in cards, lists and buttons.
- Nothing is hidden behind the bottom bar with 12 players.
- Every icon-only button has a label for screen readers.
```

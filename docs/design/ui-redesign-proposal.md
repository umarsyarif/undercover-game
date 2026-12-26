# UI redesign proposal: pastel neo-brutalism

Status: proposed, 2026-12-26. The flow bugs (items 1 to 6 below) are fixed in the current
look. The restyle has not started. The separate pass-the-phone screen comes with it.
Prototype prompt: [ui-prototype-prompt.md](ui-prototype-prompt.md)

## Decisions

| Topic | Decision |
|---|---|
| Scope | New style plus flow fixes. Game rules unchanged, no new features. |
| Word reveal | Hold to reveal, with a tap alternative |
| Personality | Mascots built from basic shapes |
| Prototype | Made in a design tool; the code is then written in this repo |
| Assumed | Phone first, light theme only, all text in Indonesian |

## What is wrong today

Tested by playing full games in Chromium with 5, 8 and 12 players at 390×844 and
1280×800, in light and dark system settings.

### Blocks or spoils a game

| # | Problem | Cause | Fix |
|---|---|---|---|
| 1 | Closing the last player's word pop-up freezes dealing: every card is taken and nothing moves on | Dialog can be dismissed without running `handleWordRevealNext` (`src/App.tsx`) | Reveal becomes a screen with one way forward |
| 2 | Closing the elimination pop-up lets the group remove two players in one round and skips the win check | Same pattern with `handleEliminationConfirm` | Role reveal becomes a screen |
| 3 | The back button on the dealing and describe screens wipes the game with no warning | `onBack={handleBackToSetup}` | Confirmation sheet |
| 4 | The word appears as soon as a name is entered, while others can see the phone | `handleNameSubmit` opens the word dialog directly | Pass-the-phone screen and hold to reveal |
| 5 | Eliminating is instant, with no undo | `handleEliminatePlayer` | Confirmation sheet |
| 6 | A wrong Mr. White guess gives no feedback; the next round just starts | `handleMrWhiteGuess` | "Tebakan salah!" state |

### Hard to use

| # | Problem | Fix |
|---|---|---|
| 7 | Back and help are blank white boxes in light mode (contrast 1.1:1). The global `button` rule in `src/index.css` paints them near-white under a white icon | Delete the leftover Vite starter styles |
| 8 | The help button has no action | Rules sheet |
| 9 | The bottom button covers the last player cards | Solid bottom bar with reserved space |
| 10 | Names are 12px white on green at 2.3:1 (4.5:1 is the minimum) | Ink on pastel, 18px |
| 11 | Main buttons are 36px tall: the component's `h-9` beats the added `py-4` | 56px button size |
| 12 | Player cards are clickable `div`s, so a keyboard cannot reach them | Real buttons |
| 13 | Two columns of tall cards: 12 players need a lot of scrolling | 3 columns above 6 players; a list for speaking order |
| 14 | Two players can use the same name | Inline error |
| 15 | A "Game has ended!" pop-up covers the actual result | Remove it |
| 16 | Mixed languages, and unclear text such as "1U 1W" and "Deskripsi Waktu" | One Indonesian copy set |

## Design direction

**The main risk** is that pastels and neo-brutalism pull against each other. The style
gets its force from contrast, and pastels remove contrast. If everything gets a pastel fill,
a thick border and a shadow, the result looks like a nursery and nothing stands out. Four
rules prevent that:

1. **Ink carries the contrast.** Outlines, text and the main button are `#1F1A2E`.
2. **A shadow means tappable.** Static panels have an outline only.
3. **One pastel per phase**, so players know the phase at a glance.
4. **Roles are never a pastel.** Mascots are colourful, so a role colour would look like a clue.

### Contrast

| Pastel | Ink `#1F1A2E` | Muted `#574F6B` | Error `#A3123A` |
|---|---|---|---|
| Cream `#FFF8EC` | 16.0 | 7.3 | 7.4 |
| Mint `#B8EBD0` | 12.7 | 5.8 | 5.9 |
| Lavender `#D3C7FF` | 10.7 | 4.9 | 4.9 |
| Butter `#FFE58F` | 13.5 | 6.2 | 6.2 |
| Peach `#FFCBA8` | 11.5 | 5.2 | 5.3 |
| Rose `#FFB8C6` | 10.4 | 4.7 | 4.8 |
| Sky `#B5DEFF` | 11.9 | 5.4 | 5.5 |
| Stone `#E4DED2` | 12.6 | 5.7 | 5.8 |

All pass WCAG AA for normal text (4.5:1).

## Build order, after the prototype is approved

1. **Tokens and base:** remove the starter CSS, set colours, shadows and fonts in Tailwind.
2. **Components:** button, card, input, sheet, player card, mascot (inline SVG), role badge.
3. **Flow:** carry over the fixes for items 1 to 6 and add the pass-the-phone screen.
4. **Screens:** setup, dealing, describe, vote, results.
5. **Check:** repeat the same playthroughs and accessibility scan.

Constraints:

- `public/_headers` blocks external fonts, so self-host them with
  `@fontsource-variable/bricolage-grotesque` and `@fontsource-variable/figtree`.
- Only 5 of the 47 files in `src/components/ui` are used. Restyle those, not all of them.
- Holding a card on a phone can trigger text selection or the context menu; suppress both,
  and hide the word when the app loses focus.

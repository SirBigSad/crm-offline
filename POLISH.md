# Polish list progress

The two lists of 100 (1-100 polish and optimisation, 101-200 workflow and UI/UX) are worked through in rounds, one build each.

## Done
- Round 1 (build 45): 33, 37, 41, 50, 56, 58, 80
- Round 2 (build 46): 30 (clear button; no count yet), 97, 99, 109, 148, 157, 164, 170, 178, 179, 189
- Round 3 (build 47): 65, 130
- Round 4 and 5 (build 49): 21, 24, 28, 64, 69, 72, 75, 177
- Round 6 and 7 (build 51): 34, 35, 113, 197
- Round 8 (build 52): 57, 137, 138, 140
- Round 9 and 10 (build 54): 2 (lists load the next stretch as you scroll), 3, 5, 42, 44, 45
- Round 11 (build 55): 100, 104, 147, 184
- Round 12 (build 56): 150, 169, 193
- Round 13 (build 57): 59, 77, 78
- Round 14 (build 58): 83, 84, 89
- Batch 15 and 16 (build 60): 17, 22, 23, 25, 43, 47, 62, 66, 73, 74, 98, 142, 143, 186
- Batch 17 (build 61): 26, 79, 105, 158, 166
- Batch 18 (build 62): 60, 94, 102, 131, 136, 192
- Batch 19 (build 63): 107, 112, 118, 124, 182, 188
- Batch 20 (build 64): 15, 19, 31, 38, 116
- Batch 21 (build 65): 4, 7, 9, 88 (indexes rebuild only when their own kind of record changes; measured with tests/bench/big.js)
- Batch 22 (build 66): 36, 46, 93, 199 (PC), 200 (PIN, not fingerprint)
- Batch 23 (build 67): 8, 86, 111, 117; fixed list auto-loading pressing a button that could not move on
- Batch 24 and 25 (build 68): 13, 27, 54, 87, 149, 195 (text; PDFs were already shared in), 196 (written without a phone to test on)
- Consistency round (build 69): 171 (one text scale: 16 off-scale sizes brought onto it), 165 (the one raw error message reworded). Audited and found already consistent: 91, 168, 174, 175, 176, 180
- Batch 26 (build 70): 108, 133, 163, 198

- Batch 27 (build 71): 18, 106

## Looked at and left alone, with the reason
- 6 shrink the app file: it loads from the device itself, so its size costs nothing noticeable
- 63 running late: stops have no times to shift
- 129 voice to text: the phone keyboard's mic key already does this
- 154 related records as chips: the lists carry more than chips would
- 172 breathing room on the phone: checked on screenshots, spacing is already even; waiting for a named screen
- 187 multiple windows: two windows would overwrite each other's data

## Already in the app before the lists
1, 10, 11, 12, 14, 16, 20, 90, 70, 114, 128, 191, 194, 151, 156, 29, 32, 55, 103, 39, 40, 49, 51, 52, 95, 115, 125, 127, 134, 135, 61, 68, 92, 67, 96, 101, 110, 120, 123, 152, 159, 160, 162, 53, 71, 81, 82, 85, 119, 121, 122, 126, 139, 132, 76, 141, 144, 145, 146, 153 (partly), 155, 181, 185, 167, 173, 183, 190

## Tuned on a real file
- 48: the ECAT reader was tuned against a real 116-page Chassis Print: section codes with letters, wrapped descriptions, short part numbers, software parameter lines left out, and the table of contents used to group parts by system.

## Not started
Everything else.

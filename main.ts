"use strict";

// Whitespace squeezer: collapse every run of spaces/tabs to one space,
// trim leading and trailing blanks from each line, keep every LF and
// every other byte exactly as it is. Byte-level work is safe because
// 0x20, 0x09 and 0x0A never occur inside a multi-byte UTF-8 sequence.
// The output is never longer than the input, so the input buffer is
// rewritten in place with a read index and a write index.

const fs = require("node:fs");

const file = fs.readdirSync("/input")[0];
const data = fs.readFileSync("/input/" + file);
const n = data.length;
const SPACE = 0x20;

let read = 0;
let write = 0;
let hasText = false; // the current line holds a non-blank byte
let pending = false; // a blank run follows text and is not yet emitted

while (read < n) {
  const byte = data[read++];
  if (byte === 0x0a) {
    // LF: a pending blank run was trailing, so it is dropped.
    data[write++] = byte;
    hasText = false;
    pending = false;
  } else if (byte === SPACE || byte === 0x09) {
    // Blank: leading blanks are dropped at once; blanks after text are
    // remembered and emitted as one space only if more text follows.
    if (hasText) pending = true;
  } else {
    if (pending) {
      data[write++] = SPACE;
      pending = false;
    }
    data[write++] = byte;
    hasText = true;
  }
}
// A pending blank run at end of file was trailing and is dropped.

fs.mkdirSync("/output", { recursive: true });
fs.writeFileSync(
  "/output/" + file.slice(0, -3) + ".out",
  data.subarray(0, write)
);

const fs = require('fs');
const path = require('path');

const statePath = path.join(__dirname, '..', 'data', 'state.json');

function readState() {
  try {
    const raw = fs.readFileSync(statePath, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    const fallback = { rpRunning: false, players: 0, warns: {} };
    writeState(fallback);
    return fallback;
  }
}

function writeState(state) {
  fs.writeFileSync(statePath, JSON.stringify(state, null, 2), 'utf-8');
}

module.exports = { readState, writeState };

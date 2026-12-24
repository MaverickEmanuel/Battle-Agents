// The tools whose use counts. To add one, write a file like the others here, list it below, and name it in the
// game's shared/harnesses.js. Each file exports:
//   id                    what the game calls the tool
//   logs(env)             [{path, log}], every file there may be. log: the tool's own id for the conversation, which
//                         must be the same on every computer
//   read(row, memo, log)  what one line adds, {at, prompt, tokens, id, log}, or null
//     at      when it was written
//     prompt  true if a person typed it. The text itself never leaves this function
//     tokens  new tokens only: input, output and cache writes, without cache reads
//     id      lines with the same id are one prompt or response, and `tokens` is its total so far
//     log     only from a file that holds several conversations
//     memo    a small plain object that is kept with this file, for what later lines are compared with
import antigravity from './antigravity.js'
import claude from './claude.js'
import codex from './codex.js'

export const harnesses = [claude, codex, antigravity]

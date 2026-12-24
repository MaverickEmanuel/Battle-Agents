// Claude Code. history.jsonl has what people type, in all sessions. Tokens are in a log per session, with one more
// for each of its subagents.
import { homedir } from 'node:os'
import { join, relative, sep } from 'node:path'
import { jsonlFiles, sum } from '../files.js'

export default {
  id: 'claude',
  logs(env) {
    const home = env.CLAUDE_CONFIG_DIR || join(homedir(), '.claude'), projects = join(home, 'projects')
    // projects/<project>/<session>.jsonl and projects/<project>/<session>/subagents/<agent>.jsonl
    const session = path => relative(projects, path).split(sep)[1]?.replace(/\.jsonl$/, '')
    return [{ path: join(home, 'history.jsonl') }, ...jsonlFiles(projects).map(path => ({ path, log: session(path) }))]
  },
  read(row) {
    const usage = row.type === 'assistant' && row.message?.usage
    if (usage) {
      return { at: row.timestamp, id: row.message.id, tokens: sum(usage.input_tokens, usage.output_tokens, usage.cache_creation_input_tokens) }
    }
    if (row.type || !row.display?.trim?.() || row.display.trimStart().startsWith('/')) return null
    return { at: row.timestamp, id: row.sessionId + ':' + row.timestamp, log: row.sessionId, prompt: true }
  }
}

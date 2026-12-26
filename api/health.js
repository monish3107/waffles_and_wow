import { handler, setupProblems } from '../server/core.js'

// Says what is missing from the setup, without revealing any values.
export default handler({
  GET() {
    return { problems: setupProblems() }
  },
})

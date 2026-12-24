import {startTracker} from '../plugin/lib/watch.js'
const [url,token]=process.argv.slice(2)
if(!url||!token)throw Error('Use the pairing command on the Progress page in your guest browser.')
startTracker(url,token)

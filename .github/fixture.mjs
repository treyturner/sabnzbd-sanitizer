import assert from 'node:assert/strict'
import http from 'node:http'

let cleared = false
http.createServer((req, res) => {
  const q = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams)
  assert.equal(q.apikey, 'fixture')
  assert.equal(q.output, 'json')
  const send = body => res.end(JSON.stringify(body))
  if (q.mode === 'warnings') {
    if (!q.name) return send({warnings: [{text: 'Fixture alert'}]})
    assert.equal(q.name, 'clear')
    cleared = true
    return send({status: true})
  }
  assert.equal(q.mode, 'history')
  if (!q.name) return send({history: {last_history_update: 1, slots: [
    {nzo_id: 'a', name: 'done', category: 'fixture', status: 'Completed'},
    {nzo_id: 'b', name: 'keep', category: 'other', status: 'Completed'},
    {nzo_id: 'c', name: 'busy', category: 'fixture', status: 'Downloading'}
  ]}})
  assert.ok(cleared)
  assert.equal(q.name, 'delete')
  assert.equal(q.value, 'a')
  assert.equal(q.del_files, '1')
  console.log('verified')
  send({status: true})
}).listen(8080, '127.0.0.1')

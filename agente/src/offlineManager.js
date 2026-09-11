const { randomUUID } = require('node:crypto')

function createOfflineManager({ store, server, send, session }) {
  let syncing = null
  let connection = 'offline'
  const key = (user) => server + '|' + user.id
  const mine = (r) => session.usuario && r.owner === key(session.usuario)
  function status() {
    const records = store.read().records.filter(mine)
    return { connection, pending: records.filter(r => r.state === 'pending').length,
      errors: records.filter(r => ['error', 'interrupted'].includes(r.state)).length }
  }
  // Never replay a repair interrupted by an app/OS shutdown.
  store.update(s => s.records.forEach(r => {
    if (r.state === 'running') {
      r.state = 'interrupted'
      r.body.resultado = 'falha'
      r.body.detalhes = 'Execucao interrompida; resultado desconhecido. Verifique o computador antes de repetir.'
    }
  }))
  function saveLogin(token, user) {
    store.update(s => { s.profiles[server] = { token, user } })
    session.salvar(token, user)
    connection = 'online'
  }
  function resume() {
    const saved = store.read().profiles[server]
    if (!saved) throw new Error('Faca o primeiro login com internet neste computador.')
    session.salvar(saved.token, saved.user)
    connection = 'offline'
    return saved.user
  }
  function logout() {
    store.update(s => { delete s.profiles[server] })
    session.limpar()
    connection = 'offline'
  }
  function enqueue(resource, body, state = 'pending') {
    if (!session.usuario) throw new Error('Entre na sua conta antes de continuar.')
    const records = store.read().records
    if (records.filter(mine).filter(r => r.state !== 'synced').length >= 500) throw new Error('Fila local cheia. Sincronize antes de executar novas acoes.')
    const record = { id: randomUUID(), owner: key(session.usuario), server, resource, body,
      createdAt: new Date().toISOString(), state }
    store.update(s => { s.records.push(record) })
    return record.id
  }
  function finish(id, result) {
    store.update(s => {
      const r = s.records.find(r => r.id === id)
      if (!r) throw new Error('Registro local ausente')
      r.body.resultado = result.resultado === 'sucesso' ? 'sucesso' : 'falha'
      r.body.detalhes = String(result.detalhes || '').slice(0, 10000)
      r.state = 'pending'
    })
  }
  function sync() {
    if (syncing) return syncing
    syncing = (async () => {
      if (!session.usuario || !session.token) return status()
      const owner = key(session.usuario)
      const token = session.token
      const profile = session.usuario
      const pending = store.read().records.filter(r => r.owner === owner && ['pending', 'interrupted'].includes(r.state))
      try {
        const capability = await send('/procedimentos/offline-status', { token })
        if (capability.protocol !== 1) throw new Error('Servidor sem suporte offline')
        connection = 'online'
      } catch (e) {
        connection = [401, 403, 422].includes(e.status) ? 'login-required' : 'offline'
        return status()
      }
      for (const record of pending) {
        if (session.usuario !== profile || session.token !== token) break
        try {
          const body = { ...record.body, evento_id: record.id }
          if (record.resource === '/procedimentos') body.executado_em = record.createdAt
          const receipt = await send(record.resource, { method: 'POST', token, body })
          // Old servers must not silently accept offline writes without deduplication.
          if (receipt.evento_id !== record.id) throw Object.assign(new Error('Atualize o servidor para suportar sincronizacao offline.'), { status: 409 })
          store.update(s => {
            const r = s.records.find(r => r.id === record.id)
            r.state = 'synced'
            r.remoteId = receipt.id
            delete r.error
            // Bound local storage while retaining every unsynced item.
            const done = s.records.filter(r => r.owner === owner && r.state === 'synced')
            const old = new Set(done.slice(0, Math.max(0, done.length - 200)).map(r => r.id))
            s.records = s.records.filter(r => !old.has(r.id))
          })
        } catch (e) {
          if ([401, 403, 422].includes(e.status)) { connection = 'login-required'; break }
          if (e.status && e.status < 500 && e.status !== 429) {
            store.update(s => { const r = s.records.find(r => r.id === record.id); r.state = 'error'; r.error = e.message })
          } else { connection = 'offline'; break }
        }
      }
      return status()
    })().finally(() => { syncing = null })
    return syncing
  }
  return { saveLogin, resume, logout, enqueue, finish, sync, status,
    history: () => store.read().records.filter(mine).map(({ id, resource, body, state, createdAt, error }) => ({ id, resource, ...body, state, createdAt, error })).reverse() }
}
module.exports = { createOfflineManager }


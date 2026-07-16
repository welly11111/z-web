function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

// GET /api/webapps — lista pública, sem login (usada pelo index.html e pelo dev.html)
// nunca seleciona a coluna "email" — ela não fica pública em hipótese nenhuma
export async function onRequestGet({ env }) {
  const { results } = await env.DB.prepare(
    'SELECT id, nome, icone, raw, criado_em AS criadoEm FROM webapps ORDER BY criado_em DESC'
  ).all();
  return json(results);
}

// POST /api/webapps — sem login, qualquer um com o link pode lançar.
// O e-mail fica guardado no banco (não aparece no catálogo público) só pra
// você saber de quem é cada ficha e poder editar/remover manualmente depois.
export async function onRequestPost({ request, env }) {
  const body = await request.json().catch(() => ({}));
  const id = (body.id || '').toString().trim();
  const nome = (body.nome || '').toString().trim();
  const icone = (body.icone || '').toString().trim();
  const raw = (body.raw || '').toString().trim();
  const email = (body.email || '').toString().trim();

  if (!id || !nome || !raw || !email) {
    return json({ erro: 'Preencha ID, nome, e-mail e URL RAW.' }, 400);
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json({ erro: 'E-mail inválido.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM webapps WHERE id = ?').bind(id).first();
  if (existing) return json({ erro: `Já existe um webapp com o ID "${id}".` }, 409);

  const criadoEm = new Date().toISOString();
  try {
    await env.DB.prepare(
      'INSERT INTO webapps (id, nome, icone, raw, email, criado_em) VALUES (?, ?, ?, ?, ?, ?)'
    ).bind(id, nome, icone, raw, email, criadoEm).run();
  } catch (err) {
    return json({ erro: 'Não foi possível salvar. Tente novamente.' }, 500);
  }

  return json({ id, nome, icone, raw, criadoEm }, 201);
}

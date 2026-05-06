import express from 'express'
import dotenv from 'dotenv'
import { query } from './db.js'

dotenv.config({ path: new URL('./.env', import.meta.url) })

const app = express()
app.use(express.json())

app.get('/api/health', async (_req, res) => {
  try {
    const r = await query('select 1 as ok')
    res.json({ ok: true, db: r.rows[0].ok === 1 })
  } catch (e) {
    res.status(500).json({ ok: false, error: e?.message ?? String(e) })
  }
})

app.get('/api/categories', async (_req, res) => {
  try {
    const r = await query('select id, name, icon from categories order by name')
    res.json(r.rows)
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.get('/api/products', async (req, res) => {
  try {
    const { cat, q } = req.query

    const where = []
    const params = []

    if (cat) {
      params.push(String(cat))
      where.push(`category_id = $${params.length}`)
    }

    if (q) {
      params.push(`%${String(q).toLowerCase()}%`)
      where.push(`lower(title) like $${params.length}`)
    }

    const sql = `
      select p.id, p.title, p.category_id as "categoryId", c.name as "categoryName", c.icon as "categoryIcon",
             p.price, p.weight, p.age_from_months as "ageFromMonths", p.description, p.accent
      from products p
      join categories c on c.id = p.category_id
      ${where.length ? 'where ' + where.join(' and ') : ''}
      order by p.id
    `

    const r = await query(sql, params)
    res.json(r.rows)
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.get('/api/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) {
      res.status(400).json({ error: 'Invalid id' })
      return
    }

    const r = await query(
      `select p.id, p.title, p.category_id as "categoryId", c.name as "categoryName", c.icon as "categoryIcon",
              p.price, p.weight, p.age_from_months as "ageFromMonths", p.description, p.accent
       from products p
       join categories c on c.id = p.category_id
       where p.id = $1`,
      [id],
    )

    if (!r.rows[0]) {
      res.status(404).json({ error: 'Not found' })
      return
    }

    res.json(r.rows[0])
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.post('/api/orders', async (req, res) => {
  const client = await (await import('./db.js')).pool.connect()
  try {
    const { customer, items } = req.body ?? {}

    const fullName = String(customer?.fullName ?? '').trim()
    const phone = String(customer?.phone ?? '').trim()
    const address = String(customer?.address ?? '').trim()
    const comment = String(customer?.comment ?? '').trim()

    if (!fullName || !phone || !address) {
      res.status(400).json({ error: 'Missing customer fields' })
      return
    }

    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'No items' })
      return
    }

    const normalized = items
      .map((x) => ({ productId: Number(x.productId), qty: Math.floor(Number(x.qty)) }))
      .filter((x) => Number.isFinite(x.productId) && Number.isFinite(x.qty) && x.qty > 0)

    if (normalized.length === 0) {
      res.status(400).json({ error: 'Invalid items' })
      return
    }

    await client.query('begin')

    const orderRes = await client.query(
      'insert into orders(full_name, phone, address, comment) values ($1, $2, $3, $4) returning id, created_at',
      [fullName, phone, address, comment],
    )

    const order = orderRes.rows[0]

    for (const line of normalized) {
      const p = await client.query('select price from products where id = $1', [line.productId])
      if (!p.rows[0]) {
        await client.query('rollback')
        res.status(400).json({ error: `Unknown productId ${line.productId}` })
        return
      }

      await client.query(
        'insert into order_items(order_id, product_id, qty, price) values ($1, $2, $3, $4)',
        [order.id, line.productId, line.qty, p.rows[0].price],
      )
    }

    await client.query('commit')

    res.status(201).json({ id: order.id, createdAt: order.created_at })
  } catch (e) {
    try {
      await client.query('rollback')
    } catch {
      // ignore
    }
    res.status(500).json({ error: e?.message ?? String(e) })
  } finally {
    client.release()
  }
})

/* ───── Admin: orders ───── */

app.get('/api/admin/orders', async (_req, res) => {
  try {
    const orders = await query(
      `select o.id, o.full_name as "fullName", o.phone, o.address, o.comment,
              o.created_at as "createdAt",
              coalesce(json_agg(json_build_object(
                'productId', oi.product_id,
                'title', p.title,
                'qty', oi.qty,
                'price', oi.price
              ) order by oi.id), '[]') as items
       from orders o
       left join order_items oi on oi.order_id = o.id
       left join products p on p.id = oi.product_id
       group by o.id
       order by o.id desc`,
    )
    res.json(orders.rows)
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.delete('/api/admin/orders/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) { res.status(400).json({ error: 'Invalid id' }); return }
    await query('delete from orders where id = $1', [id])
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

/* ───── Admin: products CRUD ───── */

app.post('/api/admin/products', async (req, res) => {
  try {
    const { title, categoryId, price, weight, ageFromMonths, description, accent } = req.body ?? {}
    if (!title || !categoryId || !price || !weight || !description || !accent) {
      res.status(400).json({ error: 'Missing required fields' }); return
    }
    const r = await query(
      `insert into products(title, category_id, price, weight, age_from_months, description, accent)
       values ($1,$2,$3,$4,$5,$6,$7)
       returning id, title, category_id as "categoryId", price, weight, age_from_months as "ageFromMonths", description, accent`,
      [title, categoryId, Number(price), weight, Number(ageFromMonths) || 0, description, accent],
    )
    res.status(201).json(r.rows[0])
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.put('/api/admin/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) { res.status(400).json({ error: 'Invalid id' }); return }

    const { title, categoryId, price, weight, ageFromMonths, description, accent } = req.body ?? {}
    if (!title || !categoryId || !price || !weight || !description || !accent) {
      res.status(400).json({ error: 'Missing required fields' }); return
    }

    const r = await query(
      `update products set title=$1, category_id=$2, price=$3, weight=$4, age_from_months=$5, description=$6, accent=$7
       where id=$8
       returning id, title, category_id as "categoryId", price, weight, age_from_months as "ageFromMonths", description, accent`,
      [title, categoryId, Number(price), weight, Number(ageFromMonths) || 0, description, accent, id],
    )
    if (!r.rows[0]) { res.status(404).json({ error: 'Not found' }); return }
    res.json(r.rows[0])
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.delete('/api/admin/products/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    if (!Number.isFinite(id)) { res.status(400).json({ error: 'Invalid id' }); return }
    await query('delete from products where id = $1', [id])
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

/* ───── Admin: categories CRUD ───── */

app.post('/api/admin/categories', async (req, res) => {
  try {
    const { id, name, icon } = req.body ?? {}
    if (!id || !name || !icon) { res.status(400).json({ error: 'Missing required fields' }); return }
    const r = await query(
      'insert into categories(id, name, icon) values ($1,$2,$3) returning id, name, icon',
      [id, name, icon],
    )
    res.status(201).json(r.rows[0])
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.put('/api/admin/categories/:id', async (req, res) => {
  try {
    const { id: catId } = req.params
    const { name, icon } = req.body ?? {}
    if (!name || !icon) { res.status(400).json({ error: 'Missing required fields' }); return }
    const r = await query(
      'update categories set name=$1, icon=$2 where id=$3 returning id, name, icon',
      [name, icon, catId],
    )
    if (!r.rows[0]) { res.status(404).json({ error: 'Not found' }); return }
    res.json(r.rows[0])
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

app.delete('/api/admin/categories/:id', async (req, res) => {
  try {
    await query('delete from categories where id = $1', [req.params.id])
    res.json({ ok: true })
  } catch (e) {
    res.status(500).json({ error: e?.message ?? String(e) })
  }
})

const port = Number(process.env.PORT ?? 3001)
const host = process.env.HOST ?? '127.0.0.1'

app.listen(port, host, () => {
  console.log(`API listening on http://${host}:${port}`)
})

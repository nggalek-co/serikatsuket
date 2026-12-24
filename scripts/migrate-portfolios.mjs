// Additive EmDash 1.8 schema migration. See docs/portfolio-rollout.md.
// Never reseed an existing instance; use the supported schema/content API.
import { readFile } from 'node:fs/promises';

const seed = JSON.parse(await readFile(new URL('../seed/seed.json', import.meta.url), 'utf8'));
const [address, flag] = process.argv.slice(2);
if (!address || (flag && flag !== '--apply')) {
  throw new Error('Usage: EMDASH_TOKEN=... node scripts/migrate-portfolios.mjs <site-url> [--apply]');
}
const origin = new URL(address);
if (origin.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(origin.hostname)) {
  throw new Error('HTTPS required except on isolated localhost.');
}
const token = process.env.EMDASH_TOKEN;
if (!token) throw new Error('EMDASH_TOKEN is required (schema/content permissions).');
const apply = flag === '--apply';
const api = '/_emdash/api';
async function request(method, path, body, { missing = false } = {}) {
  const response = await fetch(new URL(api + path, origin), {
    method,
    redirect: 'error',
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (response.status === 404 && missing) return null;
  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(`${method} ${path}: HTTP ${response.status} ${result.error?.code ?? ''} ${result.error?.message ?? ''}`);
  }
  return result.data;
}
const get = (path) => request('GET', path, undefined, { missing: true });
async function create(path, value, label) {
  console.log(`${apply ? 'CREATE' : 'PLAN'} ${label}`);
  return apply ? request('POST', path, value) : null;
}
const fieldPath = (collection) => `/schema/collections/${collection}/fields`;
async function ensureField(collection, field, existingCollection, requiredRelation) {
  const listPath = fieldPath(collection);
  const existing = existingCollection ? (await get(`${listPath}/${field.slug}`))?.item : null;
  if (existing) {
    if (existing.type !== field.type) throw new Error(`Type mismatch: ${collection}.${field.slug}`);
    if (field.type === 'reference') {
      const validation = existing.validation ?? {};
      if (validation.targetCollection !== field.validation.targetCollection ||
          (requiredRelation && validation.relation !== requiredRelation)) {
        throw new Error(`Reference mismatch: ${collection}.${field.slug}; review manually.`);
      }
    }
    console.log(`KEEP ${collection}.${field.slug}`);
    return existing;
  }
  return (await create(listPath, { validation: null, ...field }, `${collection}.${field.slug}`))?.item ?? null;
}

for (const [child, parent, parentField] of [
  ['karya', 'praktik', 'bidang'],
  ['dokumentasi_giat', 'giat', 'program'],
]) {
  const parentPath = `/schema/collections/${parent}`;
  if (!(await get(parentPath))) throw new Error(`Missing parent collection: ${parent}`);
  const schema = seed.collections.find((c) => c.slug === child);
  const { fields, titleField, ...definition } = schema;
  // titleField must be set after the field exists.
  const original = (await get(`/schema/collections/${child}`))?.item;
  if (original && (original.urlPattern !== definition.urlPattern || original.routable === false)) {
    throw new Error(`URL/routable mismatch on ${child}; review manually.`);
  }
  const current = original ?? (await create('/schema/collections', definition, child))?.item;
  for (const field of fields.filter((f) => f.type !== 'reference')) {
    await ensureField(child, field, Boolean(current));
  }
  const relationField = fields.find((f) => f.slug === parentField);
  const linking = await ensureField(child, {
    ...relationField,
    validation: { targetCollection: parent, multiple: false },
  }, Boolean(current));
  const relation = linking?.validation?.relation ?? `${child}_${parentField}`;
  if (apply && !linking?.validation?.relation) throw new Error(`Could not identify created relation: ${child}.${parentField}`);
  await ensureField(parent, {
    slug: 'portofolio',
    label: schema.label,
    type: 'reference',
    validation: { relation, targetCollection: child, relationSide: 'child' },
  }, true, relation);
  if (!current?.titleField) {
    console.log(`${apply ? 'SET' : 'PLAN'} ${child}.titleField = ${titleField}`);
    if (apply) await request('PUT', `/schema/collections/${child}`, { titleField });
  } else if (current.titleField !== titleField) {
    throw new Error(`Unexpected titleField on ${child}; review manually.`);
  }
}

const pertunjukan = seed.content.praktik.find((c) => c.slug === 'pertunjukan');
const existing = (await get('/content/praktik/pertunjukan?locale=id'))?.item;
if (existing) {
  console.log(`KEEP praktik/pertunjukan (${existing.status}); existing content remains untouched`);
} else {
  const created = await create('/content/praktik', {
    slug: pertunjukan.slug,
    locale: 'id',
    data: pertunjukan.data,
  }, 'praktik/pertunjukan');
  if (apply) {
    await request('POST', `/content/praktik/${encodeURIComponent(created.item.id)}/publish?locale=id`, {});
    console.log('PUBLISHED new praktik/pertunjukan');
  }
}
console.log(apply ? 'Migration completed; no existing content was overwritten.' : 'Dry run completed; no changes made.');

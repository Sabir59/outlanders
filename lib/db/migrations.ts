/** Forward-only. Never edit a shipped migration; add the next one. */
export const MIGRATIONS: { id: string; sql: string }[] = [
  {
    id: "001_init",
    sql: `
      create table membership_applications (
        id uuid primary key,
        received_at timestamptz not null default now(),
        full_name text not null,
        date_of_birth date not null,
        mobile text not null,
        email text not null,
        blood_group text not null,
        photo_file text not null
      );

      create table email_signups (
        id uuid primary key,
        received_at timestamptz not null default now(),
        email text not null,
        list text not null,
        unique (email, list)
      );

      create table pages (
        slug text primary key,
        data jsonb not null,
        updated_at timestamptz not null default now()
      );
    `,
  },
  {
    // Activities and store products, one JSON document per record (validated by lib/catalogue.ts on the way in and out).
    // `code` is the permanent key page-builder blocks reference; nothing is ever deleted, only archived.
    id: "002_catalogue",
    sql: `
      create table catalogue_items (
        code text primary key,
        type text not null check (type in ('activity', 'product')),
        slug text not null,
        status text not null check (status in ('draft', 'published', 'archived')),
        data jsonb not null,
        updated_at timestamptz not null default now(),
        unique (type, slug)
      );
    `,
  },
  {
    // Pages the owner makes in the editor. Their blocks are in `pages` under `custom-<slug>`, written on first publish.
    id: "003_custom_pages",
    sql: `
      create table custom_pages (
        slug text primary key,
        title text not null,
        description text not null default '',
        created_at timestamptz not null default now()
      );
    `,
  },
  {
    // Whole documents the owner edits as one: the gallery (its photo list), plus markers such as "the catalogue was
    // seeded", so deleting every item never brings the seed back.
    id: "004_site_documents",
    sql: `
      create table site_documents (
        key text primary key,
        data jsonb not null,
        updated_at timestamptz not null default now()
      );
    `,
  },
  {
    // Uploaded images, kept in the database so a host without a persistent disk (Vercel) keeps them. Every file is a
    // WebP under 200 KB (made in the browser), so a few hundred fit easily. Card photos are private: never served.
    id: "005_files",
    sql: `
      create table media_files (
        name text primary key,
        content_type text not null,
        bytes bytea not null,
        created_at timestamptz not null default now()
      );

      create table card_photos (
        name text primary key,
        content_type text not null,
        bytes bytea not null,
        created_at timestamptz not null default now()
      );
    `,
  },
];

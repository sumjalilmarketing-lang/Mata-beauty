-- Run only against an isolated local Supabase/PostgreSQL test database after
-- after applying both versioned professional review migrations in order.
begin;
create extension if not exists pgtap with schema extensions;
select plan(7);

select ok(has_function_privilege('anon', 'public.get_professional_reviews(uuid)', 'execute'),
  'anonymous clients can read the intentionally public review feed');
select ok(has_function_privilege('authenticated', 'public.get_professional_reviews(uuid)', 'execute'),
  'authenticated clients can read the review feed');
select ok((select prosecdef from pg_proc where oid='public.get_professional_reviews(uuid)'::regprocedure),
  'the RPC can read the table whose direct access is revoked');
select ok(not (pg_get_function_result('public.get_professional_reviews(uuid)'::regprocedure)
  ~* '(reviewer_id|reviewee_id|booking_id|release_at)'),
  'the public result omits reviewer, appointment, and embargo identifiers');
select ok(exists(select 1 from pg_indexes where schemaname='public'
  and indexname='booking_reviews_public_provider_created_idx'),
  'released provider feedback has a provider lookup index');
select ok(pg_get_function_result('public.get_professional_reviews(uuid)'::regprocedure)
  ~* '(public_review_count bigint, average_rating numeric)',
  'the review feed reports the total public count and average rating');
select ok((select pg_get_functiondef('public.get_professional_reviews(uuid)'::regprocedure)
  like '%release_at <= pg_catalog.now()%'
  and pg_get_functiondef('public.get_professional_reviews(uuid)'::regprocedure)
  like '%r.is_visible%'),
  'the feed is limited to released new feedback and moderated legacy feedback');

select * from finish();
rollback;

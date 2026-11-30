begin;

-- Keep booking feedback private at the table boundary. This narrowly scoped
-- RPC combines legacy moderated reviews with released client-to-provider
-- feedback without exposing reviewer or booking identifiers.
create index if not exists booking_reviews_public_provider_created_idx
  on public.booking_reviews (reviewee_id, created_at desc)
  where type = 'client_to_provider' and visibility = 'public';

create or replace function public.get_professional_reviews(target_provider_id uuid)
returns table (
  id uuid,
  rating smallint,
  comment text,
  provider_reply text,
  created_at timestamptz,
  collaborator_name text
)
language sql
stable
security definer
set search_path = ''
as $$
  with permitted_profile as (
    select
      exists (
        select 1
        from public.provider_profiles p
        where p.profile_id = target_provider_id
          and p.status = 'approved'
      ) or (select auth.uid()) = target_provider_id as allowed
  ),
  legacy_reviews as (
    select r.id, r.rating, r.comment, r.provider_reply, r.created_at, r.collaborator_name
    from public.reviews r
    cross join permitted_profile p
    where p.allowed
      and r.provider_id = target_provider_id
      and r.is_visible
      and not exists (
        select 1
        from public.booking_reviews br
        where br.booking_id = r.booking_id
          and br.type = 'client_to_provider'
      )
  ),
  released_booking_reviews as (
    select br.id, br.rating, br.comment, null::text as provider_reply,
      br.created_at, null::text as collaborator_name
    from public.booking_reviews br
    join public.bookings b on b.id = br.booking_id
    cross join permitted_profile p
    where p.allowed
      and br.reviewee_id = target_provider_id
      and b.provider_id = target_provider_id
      and b.status = 'completed'
      and br.type = 'client_to_provider'
      and br.visibility = 'public'
      and (
        br.release_at <= pg_catalog.now()
        or exists (
          select 1
          from public.booking_reviews other
          where other.booking_id = br.booking_id
            and other.type <> br.type
        )
      )
  )
  select combined.id, combined.rating, combined.comment, combined.provider_reply,
    combined.created_at, combined.collaborator_name
  from (
    select * from legacy_reviews
    union all
    select * from released_booking_reviews
  ) combined
  order by combined.created_at desc, combined.id desc;
$$;

revoke all on function public.get_professional_reviews(uuid) from public, anon, authenticated;
grant execute on function public.get_professional_reviews(uuid) to anon, authenticated;

notify pgrst, 'reload schema';
commit;

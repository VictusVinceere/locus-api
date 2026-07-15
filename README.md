# Locus API

NestJS + TypeORM + JWT + Swagger, pulling from the public RNAcentral Postgres DB.

## Heads up before you test the `limited` role

The 3 region IDs specified in the task (86118093, 86696489, 88186467) don't
exist in the live dataset right now — checked with a direct count query,
got 0 rows. So a `limited` user will get `[]` back on basically every
request. That's correct behavior given the current data, not a bug — I
verified the actual restriction logic works by temporarily testing against
region IDs that do have real rows, then put the spec's exact values back.

## Running it

pnpm install
cp .env.example .env
pnpm run start:dev

Swagger docs at http://localhost:3000/docs

## Auth

POST /auth/login with one of these:

admin / admin123 — admin role
normal / normal123 — normal role
limited / limited123 — limited role

You get a JWT back, send it as `Authorization: Bearer <token>` on the /locus calls.

## GET /locus

Filters: id, assemblyId, regionId, membershipStatus
Sideload: `?sideload=locusMembers` pulls in the related members
Sorting: sortBy (locusStart or memberCount), sortOrder (ASC/DESC)
Pagination: page, limit (defaults to 1000)

Role stuff:
- admin gets everything, no restrictions
- normal only gets columns from rnc_locus (the "rl" table), and gets a 403 if it tries to sideload
- limited always gets forced to regionId IN (86118093, 86696489, 88186467) no matter what it passes in — this happens server side in the query, not just as a validation check

## Tests

pnpm test — 5 tests covering the permission stuff (sideload rejection, column stripping, forced region filter), admin having no restrictions, and default pagination. Mocked query builder, doesn't hit the real DB.

## Other things I found while building this

Checked the actual schema instead of trusting the task's example JSON and found a couple more mismatches:

- assembly_id is actually text in the DB (like "Rrox_v1"), not int like the spec says. Went with text since that's what's real.
- rnc_locus_members' id column is just `id`, not `locus_member_id` like the example payload suggested.
- urs_taxid is actually on rnc_locus_members, not rnc_locus.

## What I didn't do

Only wired up 2 sort fields, same pattern would work for any other column.
No real user registration or password hashing — spec asked for 3 pre-defined users, so it's just a hardcoded list, not a real auth system.
Tests cover the permission logic specifically, not full e2e coverage — matches what the task asked for.

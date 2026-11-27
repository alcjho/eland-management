# AGENTS.md

Instructions for AI coding assistants working in this repository.

## Project overview

NestJS monorepo for the Eland property management system. Contains a gateway app (`apps/eland`) plus multiple microservices under `apps/`, and a shared library under `libs/eland-library`.

## Structure

- `apps/eland` — API gateway is no longer in used nginx container is used (to be deleted)
- `apps/eland-auth` — authentication service (JWT, roles, seeds)
- `apps/eland-location` — No longer used (to be deleted) as microservices. was moved to apps/eland-property/src/apps/eland-location.
- `apps/eland-property` — property service (uses TypeORM/PostgreSQL with entities in `entities/` and `migrations/`)
- `apps/eland-billing` — No longer used (to be deleted) as microservice. Is moved to apps/eland-property/src/apps/eland-billing
- `apps/eland-files` — file upload service (with multer/sharp) - Attempt to make it support AWS S3 file service seamlessly.
- `libs/eland-library` — shared library (`@eland/eland-library`), includes mail + database modules

## Commands

```bash
npm run start:files  # run the http files microservice
npm run start:auth  # run the http Authentication microservice
npm run start: property # run the http Authentication microservice
docker-compose up # will run all applications, postgres and nginx containers in the right other.
```

Individual services: No need to use individual service start from npm. Instead use docker-compose to manage individual as all services management.

## Conventions

- TypeScript, NestJS-style modules (controllers, services, modules per feature).
- Use `class-validator` DTOs for input validation.
- Follow existing directory conventions inside each app (`dto/`, `entities/`, `guards/`, `schemas/`, `secrets`/`seeds`, `strategies/`, `utilities/`).
- Property service uses TypeORM with PostgreSQL; other services may use Mongoose schemas.
- Use `@eland/eland-library` for shared code rather than duplicating in apps.
- Keep comments as minimal as possible. When a block is changed, add a short change-reference comment (e.g. `// changed: <reason>`) so the change and its why can be traced. Match existing code style.
- Do not commit secrets or env keys.

## Notes

- MongoDB is no longer used, therefore was replaced by postgres. However You may see some stalled information about Mongo. Please ignore them.

- Also to facilitate maintenance and fast implementation eland-billing, eland-lease, eland-tenant and eland-location was moved to apps/eland-property that is now considered as a well structured monolith. however, only eland-location is implemented the rest is under development.

## Reusable prompt: self-service password reset

Use this prompt when extending the auth flows:

> Finish self-service password reset in `apps/eland-auth` for every user type (admin/owner, manager, tenant). Use the existing `ElandMailService.sendPasswordResetEmail`, store only a hashed reset token with a 1-hour expiry on `User`, keep the forgot-password response generic to avoid account enumeration, invalidate the token after reset or signed-in password change, validate DTOs with `class-validator`, and add unit tests. Verify with `npx jest apps/eland-auth/src/eland-auth.service.spec.ts --runInBand --forceExit` and `npx tsc -p apps/eland-auth/tsconfig.app.json --noEmit --incremental false`.

Implementation reference:

- `POST /v1/auth/forgot-password` takes `{ email }`; `POST /v1/auth/reset-password` takes `{ token, newPassword }`. nginx forwards `/v1` to the auth service.
- The Angular app (`ng-eland`) serves `/forgot-password` and `/auth/reset-password?token=...`; set `FRONTEND_APP_URL` to that app (dev: `http://localhost:4200`) so emailed links open it. `FRONTEND_URL` remains the API gateway used by activation emails.
- User types are lowercase `users.role.name` strings (`admin`, `owner`, `manager`, `tenant`), so reset must never filter by role.
- `uuid` v14 is ESM, so Jest specs mock it; `@eland-library/*` is mapped in the root Jest config.
- Auth DB uses `DB_SYNCHRONIZE` in dev; production needs a migration for the reset columns.
- The legacy `libs/eland-library/src/dto/auth/ResetPassword.dto.ts` is email-only and unused; auth uses its own DTOs.
- Set `MAIL_FROM` for delivery; `ElandMailService` swallows mail errors.

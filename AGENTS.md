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
# Web

This is the React + TypeScript frontend for the Operations Hub full-stack challenge. It uses Vite for local development and production builds.

## Development server

Start the API first from the repository root:

```bash
dotnet run --project src/OperationsHub.Api
```

Then start the React app:

```bash
npm ci
npm start
```

Open `http://localhost:4200/`. Vite proxies `/api/*` requests to `http://localhost:5146`, so the frontend uses the same API paths in local development.

For a devcontainer or other remote environment, use:

```bash
npm run start:container
```

## Build

```bash
npm run build
```

The production build is written to `dist/`.

## Tests

```bash
npm test
```

The project includes Vitest so candidates can add focused tests without adding dependencies.

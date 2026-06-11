# AGENTS.md

## Project Overview
This is a Next.js application using:
- App Router
- TypeScript
- Tailwind CSS

## Architecture Rules
- Keep business logic out of UI components
- Use server components by default
- Use API routes for backend operations
- Use TypeScript interfaces for all API contracts

## Coding Standards
- No any types
- Use async/await
- Prefer functional components
- Keep files under 300 lines when possible

## Testing
- Add or update unit tests for changed business logic in every story
- Add or update integration tests for changed API routes or cross-module workflows in every story
- Run unit and integration tests before completing work
- Run lint before completing work
- Run build before completing work

## Commands
npm run test:unit
npm run test:integration
npm run lint
npm run build

## Response Format
Before coding:
1. Explain the plan
2. List files to modify

After coding:
1. List changed files
2. Explain changes
3. Mention any risks

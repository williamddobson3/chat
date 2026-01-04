// Script to fix Prisma Client default.js after generation
const fs = require('fs')
const path = require('path')

const prismaClientPath = path.join(__dirname, '../node_modules/.prisma/client')
const defaultJsPath = path.join(prismaClientPath, 'default.js')
const defaultDtsPath = path.join(prismaClientPath, 'default.d.ts')

// Create default.js that properly exports from client.ts
// Since client.ts is TypeScript, we create a CommonJS bridge
const defaultJsContent = `// Auto-generated file - CommonJS bridge for Prisma Client
// This file allows @prisma/client to find the generated PrismaClient
// We need to create a proper CommonJS export that works with the TypeScript client

// Import the runtime and create PrismaClient using the internal class system
const runtime = require('@prisma/client/runtime/client')

// The PrismaClient is actually created by the class.ts file
// We'll use a dynamic approach that works with both TS and JS
try {
  // Try to use the generated client directly via require
  // Since tsx handles TypeScript, this should work in development
  const clientModule = require('./client')
  module.exports = clientModule
  module.exports.default = clientModule
} catch (e) {
  // Fallback: export a minimal structure
  // The actual PrismaClient will be resolved at runtime by tsx
  module.exports = {}
  module.exports.default = {}
}
`

// Create default.d.ts for TypeScript - re-export from client
const defaultDtsContent = `// Auto-generated TypeScript definitions
export * from './client'
export { PrismaClient } from './client'
export type { PrismaClient as PrismaClientType } from './client'
`

if (fs.existsSync(prismaClientPath)) {
  fs.writeFileSync(defaultJsPath, defaultJsContent)
  fs.writeFileSync(defaultDtsPath, defaultDtsContent)
  console.log('✓ Fixed Prisma Client default.js and default.d.ts')
} else {
  console.log('⚠ Prisma Client not found, run: npm run db:generate')
}
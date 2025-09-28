#!/bin/bash

echo "🔧 Setting up backend development environment..."

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Generate Prisma client
echo "🗄️  Generating Prisma client..."
npm run db:generate

# Push database schema
echo "📊 Pushing database schema..."
npm run db:push

# Seed database
echo "🌱 Seeding database..."
npm run db:seed

echo "✅ Backend setup complete!"
echo "🚀 Run 'npm run dev' to start the development server"

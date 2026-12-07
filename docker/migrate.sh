#!/bin/sh
set -e

echo "==> Applying Prisma migrations"
npx prisma migrate deploy

COURSE_COUNT=$(node -e "const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); p.course.count().then((c) => { console.log(c); return p.\$disconnect(); });")

if [ "$COURSE_COUNT" = "0" ] || [ "$FORCE_SEED" = "true" ]; then
  echo "==> Seeding database"
  npx prisma db seed
else
  echo "==> Database already has $COURSE_COUNT courses, skipping seed (set FORCE_SEED=true to reseed)"
fi

#!/bin/sh
# Same as TIME_ZONE in the Django settings, so that server-rendered dates match
export TZ=Europe/London

if [ "$ENV" = "loc" ]
then
  >&2 echo "Starting Next.js dev server"
  cd /srv/frontend && PORT=3000 npm run dev
else
  >&2 echo "Starting Next.js prd server"
  cd /srv/frontend && PORT=3000 npm run start
fi

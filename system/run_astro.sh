#!/bin/sh
cd /srv/frontend
export PORT=3000
if [ "$ENV" = "loc" ]
then
  >&2 echo "Starting Astro dev server"
  exec npm run dev
else
  >&2 echo "Starting Astro prd server"
  export HOST=127.0.0.1
  exec npm run start
fi

#!/bin/sh
# The homepage is a static file, so it would look ready even if Django never started. Kubernetes
# checks port 80, so don't open it until both servers behind nginx answer.
until curl -sf -o /dev/null http://127.0.0.1:8000/api/posts/ && curl -s -o /dev/null http://127.0.0.1:3000/
do
  >&2 echo "nginx is waiting for Django and Astro"
  sleep 1
done
exec nginx -c /srv/system/nginx.conf

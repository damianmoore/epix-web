#!/bin/sh
if [ "$ENV" = "loc" ]
then
  >&2 echo "Starting Django runserver as not in prd mode"
  python /srv/manage.py runserver 0.0.0.0:8000
else
  cd /srv

  # New pods can't reach Postgres for the first few seconds
  for i in $(seq 1 30)
  do
    python manage.py showmigrations >/dev/null 2>&1 && break
    >&2 echo "Waiting for database"
    sleep 2
  done

  # If this fails the site never becomes ready, which fails the rollout in CI
  >&2 echo "Running database migrations"
  python manage.py migrate --noinput || exit 1

  >&2 echo "Starting Gunicorn server as in prd mode"
  exec gunicorn -b 0.0.0.0:8000 -w 4 epixweb.wsgi:application
fi

# Build the Astro site
FROM node:24-trixie-slim AS frontend

WORKDIR /srv/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci

COPY frontend ./
RUN npm run build && npm prune --omit=dev


FROM python:3.13-slim-trixie

RUN apt-get update && \
    apt-get install -y \
        build-essential \
        curl \
        git \
        libcairo2-dev \
        libffi-dev \
        libjpeg-dev \
        libpq-dev \
        locales \
        nginx-light \
        pkg-config \
        supervisor \
        && \
    apt-get clean && \
        rm -rf /var/lib/apt/lists/* \
               /tmp/* \
               /var/tmp/*

# Node is needed at runtime for the Astro server
COPY --from=frontend /usr/local/bin/node /usr/local/bin/node
COPY --from=frontend /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm && \
    ln -s ../lib/node_modules/npm/bin/npx-cli.js /usr/local/bin/npx

# Install Python dependencies
COPY requirements.txt /srv/requirements.txt
RUN pip install --no-cache-dir -r /srv/requirements.txt

# Copy project files
COPY epixweb /srv/epixweb
COPY system /srv/system
COPY static /srv/static
COPY templates /srv/templates
COPY manage.py /srv/manage.py
COPY --from=frontend /srv/frontend /srv/frontend

WORKDIR /srv

# Set environment for production
ENV ENV=prd

# Collect Django static files from apps (copy files, don't use symlinks)
RUN python manage.py collectstatic --noinput

CMD ["supervisord", "-c", "/srv/system/supervisord.conf"]

EXPOSE 80

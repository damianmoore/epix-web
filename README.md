# epix-web

The website at [epixstudios.co.uk](https://epixstudios.co.uk/): an [Astro](https://astro.build/) frontend, with Django for the content, admin and JSON API. nginx sits in front of both, in one container.

## Running it locally

Running the project should be simple if you have Make, Docker and Docker Compose installed. Run the following:

    make build
    make start

By default the site should be visible at [http://localhost:8000/](http://localhost:8000/) unless that port is already in use. The `Makefile` uses Docker Compose for the actual running of services. See the `docker-compose.yml` file for details of containers and volumes.

The database is migrated on startup but begins empty. To add content, create an admin user from a Docker shell with `python manage.py createsuperuser`, then log in at `/admin/`.

To get into a Docker shell once it is started:

    make shell

## Frontend

The frontend lives in `frontend/`.

- `src/data/` holds the homepage's copy, navigation, contact details and the About page's CV.
- `src/components/home/` has one component per homepage section.
- `src/styles/tokens.css` has the Night shift style guide's colours and type scale.
- `src/lib/spheres/` is the WebGL: one shader, and one file per scene in `scenes/`. It has no dependencies. To save power it draws fewer frames when the spheres move slowly, and none when a scene has settled.
- `src/lib/og.ts` draws the share images.

The homepage and About are built ahead of time and served by nginx. `/projects`, `/blog/…` and `/projects/…` are rendered on request from the API.

Source changes show up straight away in local development. After changing `frontend/package.json`, run `make build` and then `docker compose up -d`, because `make restart` keeps the old image. `npm run check` in `frontend/` checks the types.

## Design

The designs are in OpenPencil, in the "Epix Studios" folder (sign-in needed):

- [Style Guide](https://openpencil.epixstudios.co.uk/documents/643bf2c2-0787-4305-9e2e-68c1ebc684e7): colours, type, voice, motion and components. Check here first.
- [Homepage mockups](https://openpencil.epixstudios.co.uk/documents/96ebbc55-469e-4f2b-8033-a2895895a959): the site is built from A · Night shift. The live copy is newer.
- [Logo](https://openpencil.epixstudios.co.uk/documents/a38a453d-7cd4-464f-b4ec-d162a43d3546): the master for `frontend/src/assets/logo.svg` and `mark.svg`, which are separate copies.
- [Logo refinements](https://openpencil.epixstudios.co.uk/documents/8c7f0f8e-eb56-4a05-9f8a-d4afcd2dba53): how the logo is constructed.
- [Typeface study](https://openpencil.epixstudios.co.uk/documents/658c3c34-7434-4785-8a1b-fc079fd75cd6): why the display face is Rethink Sans.

## URLs

Projects are at `/projects/<slug>` and blog posts at `/blog/<slug>`. Redirects from older project URLs are in `system/nginx.conf`. The RSS feed is `/projects/feed.xml`.

## Deployment

Pushing to `main` deploys to production through GitHub Actions. Other branches don't run CI. Migrations run when the container starts, and the old container stops first, so a failed migration takes the site down until it is fixed.

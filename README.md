# epix-web

Running the project should be simple if you have Make, Docker and Docker Compose installed. Run the following:

    make build
    make start

By default the site should be visible at [http://localhost:8000/](http://localhost:8000/) unless that port is already in use. The `Makefile` uses Docker Compose for the actual running of services. See the `docker-compose.yml` file for details of containers and volumes.

To get into a Docker shell once it is started:

    make shell

## Frontend

The site is built with [Astro](https://astro.build/) and lives in `frontend/`. Django provides the admin and the JSON API for posts and projects.

- `src/data/` holds the homepage's copy, navigation and contact details.
- `src/components/home/` has one component per homepage section.
- `src/styles/tokens.css` has the Night shift style guide's colours and type scale.
- `src/lib/spheres/` is the WebGL: one shader, and one file per scene in `scenes/`. It has no dependencies.

The homepage and About are built ahead of time and served by nginx. `/projects`, `/blog/…` and `/projects/…` are rendered on request from the API.

Source changes show up straight away in local development. After changing `frontend/package.json`, run `make build` again.

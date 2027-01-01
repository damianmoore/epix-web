build:
	docker compose build

start:
	docker compose up

restart:
	docker compose restart epix-web

shell:
	docker compose exec epix-web bash

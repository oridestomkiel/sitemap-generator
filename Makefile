.PHONY: install dev test build run docker-build clean

install:
	pnpm install

dev:
	pnpm run dev

test:
	pnpm run test

build:
	pnpm run build
	chmod +x dist/index.js

run:
	pnpm run start

lint:
	pnpm run lint

format:
	pnpm run format

docker-build:
	docker build -t sitemap-generator .

clean:
	rm -rf node_modules dist *.xml

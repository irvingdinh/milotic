.PHONY: build deploy

fix:
	@cd ui && bun run lint:fix

build:
	@cd ui && bun run build

deploy: build
	@cd ui && firebase deploy

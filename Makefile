.PHONY: build deploy

build:
	@cd ui && bun run build

deploy: build
	@cd ui && firebase deploy

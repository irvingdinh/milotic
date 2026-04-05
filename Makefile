.PHONY: lint kill dev build deploy

DEPLOY_HOST := ubuntu@100.70.30.35
DEPLOY_PATH := /home/ubuntu/Workspace/github.com/irvingdinh/milotic

lint:
	@cd api && bun run lint && bun run format && bun run build
	@cd ui && bun run lint:fix && bun run build

kill:
	@-lsof -ti :35000 | xargs kill -15 2>/dev/null; true
	@-lsof -ti :35010 | xargs kill -15 2>/dev/null; true

dev: kill
	@echo "" & \
	cd api && bun run start & \
	cd ui && bun run dev & \
	wait

build:
	@cd api && bun run build
	@cd ui && bun run build

deploy:
	rsync -avz --delete \
		--exclude='.git' \
		--exclude='node_modules' \
		--exclude='dist' \
		--exclude='.env' \
		--exclude='.playwright-cli' \
		--exclude='.idea' \
		./ $(DEPLOY_HOST):$(DEPLOY_PATH)/
	ssh $(DEPLOY_HOST) 'cd $(DEPLOY_PATH) && BUILDX_NO_DEFAULT_ATTESTATIONS=1 docker compose up -d --build'

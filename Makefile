.PHONY: check lint test setup
setup:
	@mkdir -p .data && [ -f .data/notes.json ] || echo '[]' > .data/notes.json
lint:
	@node scripts/lint.js
test: setup
	@node --test test/
check: lint test

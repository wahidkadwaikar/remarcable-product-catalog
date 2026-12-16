# Remarcable Product Catalog

A small Django + Next.js app for browsing products. You can search products by description and filter them by category and tags. The filters can be used together and cleared when you want to display the entire catalog.

## Backend

I used [mise](https://mise.jdx.dev) to manage the tool versions for this project (Python, uv, Node and pnpm, pinned in `mise.toml`). You need Python 3.12 and uv to run this project. 

There are also mise tasks for the common commands: `mise run setup` installs everything and runs the migrations, and there are `backend`, `frontend` and `seed` tasks too.

```bash
uv sync
uv run python manage.py migrate
uv run python manage.py seed_data
uv run python manage.py runserver
```

`seed_data` loads the sample categories, tags and products. Running it multiple times is fine, it will not create duplicates.

The admin is at http://localhost:8000/admin/ . Run `uv run python manage.py createsuperuser` first if you want to log in there. If you do not have uv, you can use pip with the included `requirements.txt` instead.

## Frontend

You will need Node 22 and pnpm.

```bash
cd frontend
pnpm install
pnpm dev
```

Open http://localhost:3000 . The page talks to the Django API on http://localhost:8000 by default. For a production build run `pnpm build` and then `pnpm start` in the frontend folder.

## API

`GET /api/products/` is the main endpoint. It accepts:

- `q` - search text, matched against the product description
- `category` - a category id, for example `category=2`
- `tags` - a tag id. Repeat the parameter to require more than one tag, for example `tags=1&tags=9`. Since tag requirement wasn't clear, I decided to require them all instead of using the OR condition.

Example combining all three:

```bash
curl "http://localhost:8000/api/products/?q=organic&category=2&tags=7"
```

`GET /api/categories/` and `GET /api/tags/` return the lists (with product counts) that the page uses for its dropdown and tag pills.

## Notes

- Search only looks in the description, not the product name. It is case-insensitive.
- Multiple selected tags are combined with AND: the product must have every selected tag.
- Invalid `category` or `tags` values return HTTP 400 with a JSON error.
- Each product has one category and can have many tags.
- The frontend sends category and tag ids, and the API expects ids too.
- I included the SQLite database (`db.sqlite3`) with the sample data already in it, so the app should work straight after cloning. Run `seed_data` again if you ever want to reset the data.

## AI attribution

Some parts were made with AI's assistance: the sample data in `catalog/management/commands/seed_data.py` (category/tag names and product names/descriptions), and the shadcn styling classes in `frontend/app/catalog-page.tsx` (layout and tag-pill styles). I reviewed and adjusted these while building the project.

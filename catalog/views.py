from django.db.models import Count
from django.http import JsonResponse
from django.views.decorators.http import require_GET

from .models import Category, Product, Tag


def serialize_product(product):
    return {
        "id": product.pk,
        "name": product.name,
        "description": product.description,
        "category": {"id": product.category_id, "name": product.category.name},
        "tags": [{"id": tag.pk, "name": tag.name} for tag in product.tags.all()],
    }


@require_GET
def product_list(request):
    products = Product.objects.select_related("category").prefetch_related("tags")

    query = request.GET.get("q", "").strip()

    if query:
        products = products.filter(description__icontains=query)

    category = request.GET.get("category", "").strip()
    if category:
        try:
            category_id = int(category)
        except ValueError:
            return JsonResponse({"error": "Invalid category id."}, status=400)
        products = products.filter(category_id=category_id)

    tag_ids = []
    for raw_id in request.GET.getlist("tags"):
        raw_id = raw_id.strip()
        if not raw_id:
            continue
        try:
            tag_ids.append(int(raw_id))
        except ValueError:
            return JsonResponse({"error": "Invalid tag id."}, status=400)

    if tag_ids:
        for tag_id in tag_ids:
            products = products.filter(tags__id=tag_id)

    result = [serialize_product(product) for product in products]
    return JsonResponse(
        {
            "products": result,
            "count": len(result),
            "filters": {"q": query, "category": category, "tags": tag_ids},
        }
    )


def _with_product_counts(model, key):
    items = model.objects.annotate(product_count=Count("products")).values(
        "id", "name", "product_count"
    )
    return JsonResponse({key: list(items)})


@require_GET
def category_list(request):
    return _with_product_counts(Category, "categories")


@require_GET
def tag_list(request):
    return _with_product_counts(Tag, "tags")

from django.urls import path

from . import views

app_name = "catalog"

urlpatterns = [
    path("api/products/", views.product_list, name="product-list"),
    path("api/categories/", views.category_list, name="category-list"),
    path("api/tags/", views.tag_list, name="tag-list"),
]

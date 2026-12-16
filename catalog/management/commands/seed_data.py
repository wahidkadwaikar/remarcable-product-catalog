from django.core.management.base import BaseCommand

from catalog.models import Category, Product, Tag

CATEGORIES = [
    "Electronics",
    "Clothing",
    "Home & Kitchen",
    "Books",
    "Sports & Outdoors",
    "Beauty & Personal Care",
]

TAGS = [
    "best-seller",
    "new-arrival",
    "on-sale",
    "eco-friendly",
    "wireless",
    "water-resistant",
    "organic",
    "handmade",
    "lightweight",
    "durable",
    "gift-idea",
    "premium",
]

PRODUCTS = [
    ("Aurora Wireless Headphones", "Wireless over-ear headphones with active noise cancellation, plush cushions and a 40-hour battery for music lovers.", "Electronics", ["wireless", "best-seller", "premium"]),
    ("Pulse Smartwatch", "Fitness smartwatch tracking heart rate, sleep and workouts, with a bright always-on display and a water-resistant strap.", "Electronics", ["wireless", "water-resistant", "new-arrival"]),
    ("Volt 65W USB-C Charger", "Compact USB-C fast charger that powers phones, tablets and laptops, with a durable braided cable.", "Electronics", ["durable", "best-seller"]),
    ("Cinema Soundbar", "Slim home-audio soundbar delivering clear dialogue and deep bass for movies, shows and music nights.", "Electronics", ["premium", "gift-idea"]),
    ("Everyday Organic Cotton T-Shirt", "Soft, breathable organic cotton t-shirt with a relaxed fit, perfect for everyday comfort in any season.", "Clothing", ["organic", "best-seller"]),
    ("Trailhead Water-Resistant Jacket", "Lightweight water-resistant hooded jacket with sealed zips, built for rainy hikes and daily commutes.", "Clothing", ["water-resistant", "lightweight", "durable"]),
    ("Merino Wool Sweater", "Warm merino wool sweater that regulates temperature and resists odours for comfortable outdoor wear.", "Clothing", ["premium", "new-arrival"]),
    ("Denim Trucker Jacket", "Classic durable denim jacket with reinforced stitching and a timeless fit that pairs with anything.", "Clothing", ["durable", "gift-idea"]),
    ("Stoneware Dinner Set", "Handmade stoneware dinner set for four with a speckled glaze, crafted for weekday meals and dinner parties.", "Home & Kitchen", ["handmade", "gift-idea", "premium"]),
    ("Cast Iron Skillet", "Pre-seasoned cast iron skillet that sears evenly and moves from stovetop to oven for versatile cooking.", "Home & Kitchen", ["durable", "best-seller"]),
    ("Bamboo Utensil Set", "Eco-friendly bamboo utensil set with spatula, spoon and tongs, gentle on non-stick cookware.", "Home & Kitchen", ["eco-friendly", "lightweight"]),
    ("Linen Table Runner", "Handwoven organic linen table runner with a natural texture, handmade for everyday dining.", "Home & Kitchen", ["handmade", "eco-friendly", "organic"]),
    ("The Focused Mind", "A practical book on building deep-focus habits, organising work and protecting attention.", "Books", ["best-seller", "gift-idea"]),
    ("Sourdough Baking Basics", "Step-by-step sourdough guide using an organic starter, from first feed to a crusty loaf.", "Books", ["organic", "handmade"]),
    ("Atlas of Mountain Trails", "Illustrated atlas of mountain trails with maps, routes and seasonal wildlife notes for hikers.", "Books", ["premium", "gift-idea"]),
    ("Mindful Mornings", "A gentle guided book for calm mornings, with reflection prompts and simple stretching routines.", "Books", ["new-arrival", "eco-friendly"]),
    ("Summit Trail Shoes", "Lightweight, water-resistant trail running shoes with grippy soles for muddy paths and rocky routes.", "Sports & Outdoors", ["lightweight", "water-resistant", "durable"]),
    ("Pro Yoga Mat", "Extra-thick non-slip yoga mat with alignment lines for home practice and studio sessions.", "Sports & Outdoors", ["best-seller", "eco-friendly"]),
    ("Insulated Steel Bottle", "Double-wall insulated steel bottle that keeps drinks cold for 24 hours on hikes, rides and training days.", "Sports & Outdoors", ["durable", "on-sale"]),
    ("Adjustable Dumbbell Set", "Adjustable dumbbell set from 5 to 25 pounds for strength training in small spaces.", "Sports & Outdoors", ["premium", "new-arrival"]),
    ("Botanical Face Oil", "Organic botanical face oil with rosehip and jojoba for dry skin, used morning and night.", "Beauty & Personal Care", ["organic", "premium", "handmade"]),
    ("Shea Repair Hand Cream", "Rich shea butter hand cream that softens dry hands and absorbs without a greasy finish.", "Beauty & Personal Care", ["gift-idea", "best-seller"]),
    ("Herbal Shampoo Bar", "Solid herbal shampoo bar with rosemary and mint: plastic-free, organic herbs and long lasting.", "Beauty & Personal Care", ["eco-friendly", "new-arrival", "organic"]),
    ("Mineral Clay Mask", "Mineral clay face mask that draws out impurities for a clearer, calmer complexion in fifteen minutes.", "Beauty & Personal Care", ["on-sale", "premium"]),
]


class Command(BaseCommand):
    help = "Load sample categories, tags and products (idempotent)."

    def handle(self, *args, **options):
        categories = {name: Category.objects.get_or_create(name=name)[0] for name in CATEGORIES}
        tags = {name: Tag.objects.get_or_create(name=name)[0] for name in TAGS}

        for name, description, category_name, tag_names in PRODUCTS:
            product, _ = Product.objects.update_or_create(
                name=name,
                defaults={"description": description, "category": categories[category_name]},
            )
            product.tags.set(tags[tag] for tag in tag_names)

        self.stdout.write(self.style.SUCCESS(
            f"Seeded {Category.objects.count()} categories, "
            f"{Tag.objects.count()} tags and {Product.objects.count()} products."
        ))

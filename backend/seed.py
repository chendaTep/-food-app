"""
Seed script for Munch: 10 restaurants, 5-6 menu items each.

Put this file in the backend/ folder (next to requirements.txt), then run
from that folder with your venv active:

    python seed.py            # adds only restaurants that don't exist yet
    python seed.py --reset    # wipes restaurants + menu_items first, then seeds

Images are stored as paths. Put the image files in:
    frontend/public/images/restaurants/   (10 files, see RESTAURANTS below)
    frontend/public/images/food/          (one file per item, named after the item)
Run `python seed.py --list` to print every file name you need.
Then the React app can use them directly, e.g. <img src={item.image_url} />
"""
import re
import sys
from decimal import Decimal

from sqlalchemy import text

# Loading app.main imports every model, so all relationships can resolve.
import app.main  # noqa: F401
from app.database import SessionLocal  # change the name if yours differs
from app.models.menu_item import MenuItem
from app.models.restaurant import Restaurant
from app.models.user import User

IMAGE_OVERRIDES = {
    "Num Banh Chok": "/images/food/num-banh-chok.webp",
    "Pepperoni Pizza": "/images/food/pepperoni-pizza.webp",
    "French Fries": "/images/food/french-fries.avif",
    "Green Tea": "/images/food/green-tea.avif",
    "Beef Noodle Soup": "/images/food/beef-noodle-soup.webp",
    "Spaghetti Bolognese": "/images/food/spaghetti-bolognese.webp",
    "Beef Lasagna": "/images/food/beef-lasagna.webp",
    "Chicken Caesar Salad": "/images/food/chicken-caesar-salad.webp",
    "Spaghetti Carbonara": "/images/food/spaghetti-carbonara.jpeg",
}


def food_image(name):
    if name in IMAGE_OVERRIDES:
        return IMAGE_OVERRIDES[name]
    slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")
    return f"/images/food/{slug}.jpg"


# (name, description, address, phone, image file, [(item, description, price, food type), ...])
RESTAURANTS = [
    (
        "Angkor Khmer Kitchen",
        "Traditional Cambodian dishes cooked the home-style way.",
        "St. 51, Phnom Penh", "012 345 001", "angkor-khmer.jpg",
        [
            ("Fish Amok", "Steamed fish curry in banana leaf with coconut cream.", "5.50", "curry"),
            ("Beef Lok Lak", "Stir-fried beef with lime pepper dip and rice.", "5.00", "rice"),
            ("Kuy Teav", "Phnom Penh style pork noodle soup.", "3.50", "noodles"),
            ("Num Banh Chok", "Rice noodles with fresh fish gravy and herbs.", "3.00", "noodles"),
            ("Samlor Machu", "Sweet and sour soup with fish and vegetables.", "4.00", "soup"),
            ("Cold Brew", "Strong Khmer coffee with condensed milk.", "1.50", "coffee"),
        ],
    ),
    (
        "Slice House Pizza",
        "Hand-stretched pizza baked fresh to order.",
        "St. 240, Phnom Penh", "012 345 002", "slice-house.avif",
        [
            ("Margherita Pizza", "Tomato, mozzarella and basil.", "7.00", "pizza"),
            ("Pepperoni Pizza", "Mozzarella and spicy pepperoni.", "8.50", "pizza"),
            ("BBQ Chicken Pizza", "Chicken, onion and smoky BBQ sauce.", "9.00", "pizza"),
            ("Garlic Bread", "Toasted bread with garlic butter.", "2.50", "sandwich"),
            ("Caesar Salad", "Romaine, croutons, parmesan and dressing.", "4.50", "salad"),
            ("Coca-Cola", "Cold can 330 ml.", "1.00", "drink"),
        ],
    ),
    (
        "Burger Barn",
        "Juicy burgers, crispy fries and thick milkshakes.",
        "St. 63, Phnom Penh", "012 345 003", "burger-barn.jpg",
        [
            ("Classic Burger", "Beef patty, lettuce, tomato and house sauce.", "4.50", "burger"),
            ("Cheese Burger", "Classic burger with double cheddar.", "5.00", "burger"),
            ("Crispy Chicken Burger", "Fried chicken fillet with mayo.", "4.80", "burger"),
            ("French Fries", "Golden fries with sea salt.", "2.00", "snack"),
            ("Onion Rings", "Crunchy battered onion rings.", "2.50", "snack"),
            ("Chocolate Milkshake", "Thick and creamy.", "3.00", "drink"),
        ],
    ),
    (
        "Sakura Sushi",
        "Fresh Japanese sushi, rolls and rice bowls.",
        "St. 278, Phnom Penh", "012 345 004", "sakura-sushi.jpg",
        [
            ("Salmon Nigiri (2 pcs)", "Fresh salmon over seasoned rice.", "3.50", "sushi"),
            ("California Roll (8 pcs)", "Crab, avocado and cucumber.", "5.50", "sushi"),
            ("Tuna Roll (6 pcs)", "Tuna with sesame seeds.", "5.00", "sushi"),
            ("Miso Soup", "Tofu, seaweed and green onion.", "1.80", "soup"),
            ("Chicken Teriyaki Bowl", "Grilled chicken, teriyaki sauce and rice.", "5.80", "rice"),
            ("Green Tea", "Hot or iced.", "1.20", "drink"),
        ],
    ),
    (
        "Noodle Corner",
        "Quick bowls of noodles and Asian street snacks.",
        "St. 130, Phnom Penh", "012 345 005", "noodle-corner.jpg",
        [
            ("Beef Noodle Soup", "Slow-cooked broth with sliced beef.", "4.00", "noodles"),
            ("Fried Noodles", "Wok-fried with egg and vegetables.", "3.50", "noodles"),
            ("Wonton Soup", "Pork wontons in clear broth.", "3.80", "soup"),
            ("Spring Rolls (4 pcs)", "Crispy rolls with sweet chili dip.", "2.50", "snack"),
            ("Iced Lemon Tea", "Refreshing and not too sweet.", "1.50", "drink"),
        ],
    ),
    (
        "Pasta Bella",
        "Italian pasta and baked dishes, made the classic way.",
        "St. 175, Phnom Penh", "012 345 006", "pasta-bella.jpg",
        [
            ("Spaghetti Carbonara", "Egg, cheese and crispy bacon.", "6.50", "pasta"),
            ("Spaghetti Bolognese", "Slow-cooked meat sauce.", "6.00", "pasta"),
            ("Beef Lasagna", "Layers of pasta, beef and cheese.", "7.50", "pasta"),
            ("Penne Arrabbiata", "Spicy tomato sauce with garlic.", "5.50", "pasta"),
            ("Tiramisu", "Coffee-soaked sponge with mascarpone.", "3.50", "dessert"),
            ("Fresh Lemonade", "Squeezed to order.", "2.00", "drink"),
        ],
    ),
    (
        "Sweet Tooth Cafe",
        "Cakes, ice cream and coffee for anytime cravings.",
        "St. 308, Phnom Penh", "012 345 007", "sweet-tooth.png",
        [
            ("Chocolate Cake", "Rich chocolate sponge slice.", "3.50", "dessert"),
            ("New York Cheesecake", "Creamy cheesecake with berry sauce.", "3.80", "dessert"),
            ("Ice Cream Sundae", "Three scoops with chocolate sauce.", "3.20", "dessert"),
            ("Fluffy Pancakes", "Stack of three with honey.", "4.00", "dessert"),
            ("Warm Brownie", "With a scoop of vanilla ice cream.", "3.50", "dessert"),
            ("Caffe Latte", "Espresso with steamed milk.", "2.50", "coffee"),
        ],
    ),
    (
        "Spice Route Curry House",
        "Indian curries, fresh naan and fragrant biryani.",
        "St. 96, Phnom Penh", "012 345 008", "spice-route.jpg",
        [
            ("Chicken Tikka Masala", "Grilled chicken in creamy tomato sauce.", "6.50", "curry"),
            ("Butter Chicken", "Mild and buttery tomato curry.", "6.50", "curry"),
            ("Vegetable Curry", "Seasonal vegetables in mild spices.", "5.00", "curry"),
            ("Garlic Naan", "Soft bread baked in the tandoor.", "1.80", "sandwich"),
            ("Chicken Biryani", "Spiced rice with tender chicken.", "6.00", "rice"),
            ("Mango Lassi", "Chilled yogurt and mango drink.", "2.50", "drink"),
        ],
    ),
    (
        "Fresh Bowl Salad Bar",
        "Healthy salads, bowls and fresh juices.",
        "St. 360, Phnom Penh", "012 345 009", "fresh-bowl.jpg",
        [
            ("Greek Salad", "Feta, olives, cucumber and tomato.", "4.50", "salad"),
            ("Chicken Caesar Salad", "Grilled chicken with parmesan.", "5.50", "salad"),
            ("Quinoa Veggie Bowl", "Quinoa, roasted vegetables and hummus.", "5.80", "rice"),
            ("Avocado Toast", "Sourdough with smashed avocado.", "4.00", "sandwich"),
            ("Fresh Orange Juice", "100% squeezed oranges.", "2.50", "drink"),
            ("Berry Smoothie", "Mixed berries and yogurt.", "3.00", "drink"),
        ],
    ),
    (
        "Crispy Chicken Co.",
        "Golden fried chicken, wings and sides.",
        "St. 271, Phnom Penh", "012 345 010", "crispy-chicken.jpg",
        [
            ("Fried Chicken (2 pcs)", "Crispy outside, juicy inside.", "3.50", "chicken"),
            ("Fried Chicken (4 pcs)", "Perfect to share.", "6.50", "chicken"),
            ("Spicy Wings (6 pcs)", "Hot wings with ranch dip.", "4.50", "chicken"),
            ("Chicken Rice Bowl", "Fried chicken over steamed rice.", "4.20", "rice"),
            ("Coleslaw", "Creamy cabbage and carrot salad.", "1.50", "salad"),
            ("Pepsi", "Cold can 330 ml.", "1.00", "drink"),
        ],
    ),
]


def main():
    if "--list" in sys.argv:
        for name, _d, _a, _p, image, items in RESTAURANTS:
            print(f"restaurants/{image}")
            for item_name, *_ in items:
                print("food/" + food_image(item_name).split("/")[-1])
        return

    db = SessionLocal()
    try:
        if "--reset" in sys.argv:
            print("Resetting restaurants and menu_items ...")
            db.execute(text("SET FOREIGN_KEY_CHECKS=0"))
            db.execute(text("TRUNCATE TABLE menu_items"))
            db.execute(text("TRUNCATE TABLE restaurants"))
            db.execute(text("SET FOREIGN_KEY_CHECKS=1"))
            db.commit()

        # prefer an account with the owner/admin role, otherwise the first user
        owner = (
            db.query(User)
            .filter(User.role.in_(["owner", "admin"]))
            .order_by(User.id)
            .first()
        ) or db.query(User).order_by(User.id).first()
        if owner is None:
            print("No user found. Register one account in the app first, then run again.")
            return

        added = 0
        for name, desc, address, phone, image, items in RESTAURANTS:
            if db.query(Restaurant).filter(Restaurant.name == name).first():
                print(f"skip  {name} (already exists)")
                continue

            restaurant = Restaurant(
                owner_id=owner.id,
                name=name,
                description=desc,
                address=address,
                phone=phone,
                is_active=True,
                image_url=f"/images/restaurants/{image}",
            )
            db.add(restaurant)
            db.flush()  # gives restaurant.id before commit

            for item_name, item_desc, price, food_type in items:
                db.add(
                    MenuItem(
                        restaurant_id=restaurant.id,
                        name=item_name,
                        description=item_desc,
                        price=Decimal(price),
                        image_url=food_image(item_name),
                        is_available=True,
                    )
                )
            added += 1
            print(f"added {name} ({len(items)} items)")

        db.commit()
        print(f"Done. {added} restaurants added, owned by user id {owner.id} (role: {owner.role}).")
    finally:
        db.close()


if __name__ == "__main__":
    main()
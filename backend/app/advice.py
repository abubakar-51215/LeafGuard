"""Simple, general advice per plant and class. Not a replacement for an expert.

ADVICE[plant][class] = {"title", "what_it_is", "what_to_do"}.
The class names must match the "classes" list in models/<plant>/model_config.json.
"""
from typing import Dict, List

PLANT_NAMES = {"apple": "Apple", "mango": "Mango", "lemon": "Lemon"}


def item(title: str, what_it_is: str, what_to_do: List[str]) -> Dict:
    return {"title": title, "what_it_is": what_it_is, "what_to_do": what_to_do}


EXPERT = "Ask a local agriculture expert about a suitable, approved treatment."

APPLE = {
    "scab": item(
        "Apple scab",
        "A fungal disease that causes olive-green to dark, velvety spots on leaves and fruit. Common in cool, wet spring weather.",
        ["Rake and remove fallen leaves in autumn, they carry the fungus over winter.",
         "Prune to open the canopy so leaves dry faster.",
         "Ask a local expert about a suitable fungicide schedule."]),
    "rust": item(
        "Cedar apple rust",
        "A fungal disease that causes bright yellow-orange spots on the upper side of leaves.",
        ["Remove nearby juniper or cedar trees if possible, they host the fungus.",
         "Remove badly infected leaves.",
         "A protective fungicide in spring may help; check local advice."]),
    "frog_eye_leaf_spot": item(
        "Frog-eye leaf spot",
        "A fungal disease that makes round spots with a light centre and a dark border, like a frog's eye.",
        ["Remove infected leaves and fallen debris.",
         "Avoid overhead watering and keep good airflow.",
         "Keep the tree healthy with proper feeding and pruning."]),
    "powdery_mildew": item(
        "Powdery mildew",
        "A fungal disease that leaves a white-grey powdery coating on young leaves and shoots.",
        ["Prune and destroy infected shoots.",
         "Avoid too much nitrogen fertiliser, it creates soft new growth.",
         EXPERT]),
    "complex": item(
        "Complex (several problems)",
        "The leaf shows signs of more than one issue or a pattern that does not fit a single disease. This is the least reliable class of the model.",
        ["Take another close, clear photo in daylight to double-check.",
         "Show the leaf to a local agriculture expert.",
         "Remove badly affected leaves to limit spread."]),
    "healthy": item(
        "Healthy leaf",
        "No sign of the known diseases was found on this leaf.",
        ["Keep up regular watering, feeding and pruning.",
         "Check leaves regularly, especially in wet weather."]),
}

MANGO = {
    "anthracnose": item(
        "Anthracnose",
        "A fungal disease that makes dark brown to black, irregular spots on leaves, flowers and young fruit. It spreads fast in warm, humid and rainy weather.",
        ["Prune and burn infected twigs, leaves and fallen fruit.",
         "Thin the canopy so air moves and leaves dry quickly.",
         EXPERT]),
    "bacterial_canker": item(
        "Bacterial canker",
        "A bacterial disease that makes small, water-soaked spots that turn into raised, dark, cracked lesions, often with a yellow halo. It spreads with rain splash and wind.",
        ["Cut off and destroy infected leaves and twigs.",
         "Disinfect pruning tools between trees.",
         "Plant windbreaks to reduce wounds from wind; ask an expert about copper sprays."]),
    "cutting_weevil": item(
        "Cutting weevil damage",
        "A small beetle that cuts young leaves near the base, so tender shoots look clipped and leaves fall to the ground.",
        ["Collect and destroy fallen cut leaves, the eggs are inside them.",
         "Check new flushes of leaves often.",
         EXPERT]),
    "die_back": item(
        "Die back",
        "A fungal disease where twigs and leaves dry and die from the tip backwards. Leaves turn brown and curl, and the bark may darken.",
        ["Cut infected branches 5–10 cm below the dead part and burn them.",
         "Seal large pruning cuts.",
         EXPERT]),
    "gall_midge": item(
        "Gall midge",
        "A tiny fly whose larvae make small, raised, wart-like galls on leaves. Badly attacked leaves become deformed and fall early.",
        ["Remove and destroy leaves with many galls.",
         "Plough or rake the soil under the tree to expose the pupae.",
         EXPERT]),
    "powdery_mildew": item(
        "Powdery mildew",
        "A fungal disease that leaves a white, powdery coating on young leaves and flowers. It can cause heavy flower and fruit drop.",
        ["Remove badly infected leaves and flower clusters.",
         "Keep good airflow in the canopy.",
         "Sulphur-based sprays are often used; check local advice first."]),
    "sooty_mould": item(
        "Sooty mould",
        "A black, sooty coating on the leaf surface. The fungus grows on the sticky honeydew left by sap-sucking insects such as hoppers, mealybugs or scales.",
        ["Control the sap-sucking insects first, then the mould goes away.",
         "Wash leaves with water to remove the black layer.",
         EXPERT]),
    "healthy": item(
        "Healthy leaf",
        "No sign of the known mango diseases or pests was found on this leaf.",
        ["Keep up regular watering, feeding and pruning.",
         "Check new leaves often, especially in warm, humid weather."]),
}

LEMON = {
    "algal_leaf_spot": item(
        "Algal leaf spot",
        "Caused by an alga (not a fungus). It makes round, rusty-orange to grey, velvety raised spots on the leaf, mostly in warm, wet weather.",
        ["Prune to improve airflow and sunlight inside the tree.",
         "Avoid wetting the leaves when watering.",
         "Copper sprays are often used; check local advice first."]),
    "anthracnose": item(
        "Anthracnose",
        "A fungal disease that makes brown to dark spots and dead patches on leaves and twigs, often on weak or stressed trees.",
        ["Prune and destroy dead twigs and infected leaves.",
         "Keep the tree healthy with proper watering and feeding.",
         EXPERT]),
    "bacterial_blight": item(
        "Bacterial blight",
        "A bacterial disease that makes dark, water-soaked spots and dead areas on leaves and twigs. It spreads with rain and wind. The model often confuses it with citrus canker.",
        ["Remove and destroy infected leaves and twigs.",
         "Disinfect pruning tools.",
         "Ask an expert about copper sprays; double-check the result, this class is the hardest for the model."]),
    "black_spot": item(
        "Black spot",
        "A fungal disease that makes small, dark, sunken spots on leaves and fruit.",
        ["Remove fallen leaves and fruit under the tree.",
         "Prune to keep the canopy open.",
         EXPERT]),
    "citrus_canker": item(
        "Citrus canker",
        "A bacterial disease that makes raised, corky, brown spots with a yellow ring, on both sides of the leaf. It is very contagious.",
        ["Remove and destroy infected leaves and twigs.",
         "Disinfect tools and hands after touching infected plants.",
         "Control leaf miners, their wounds help canker enter; ask about copper sprays."]),
    "citrus_hindu_mite": item(
        "Citrus hindu mite",
        "Tiny mites that feed in colonies along the leaf veins under a fine web, leaving yellow patches on the leaf.",
        ["Spray the undersides of leaves with a strong water jet.",
         "Remove badly infested leaves.",
         EXPERT]),
    "citrus_leafminer": item(
        "Citrus leafminer",
        "A small moth whose larvae tunnel inside young leaves, leaving silvery, winding trails and curled leaves.",
        ["Remove badly mined young shoots.",
         "Avoid heavy feeding that forces many soft new leaves at once.",
         EXPERT]),
    "citrus_pest": item(
        "Citrus pest damage",
        "General insect damage (for example aphids, scales or caterpillars) that leaves holes, spots or sticky, distorted leaves.",
        ["Look closely at both sides of the leaf to find the insect.",
         "Remove badly damaged leaves.",
         EXPERT]),
    "citrus_scab": item(
        "Citrus scab",
        "A fungal disease that makes raised, rough, wart-like scabs on young leaves and fruit, often in cool, wet weather.",
        ["Prune to improve airflow and let leaves dry.",
         "Remove infected leaves and fallen debris.",
         EXPERT]),
    "curl_leaf": item(
        "Leaf curl",
        "Leaves curl, cup or twist. It is often caused by sap-sucking insects (aphids, mites) or by a virus, and sometimes by water stress.",
        ["Check under the leaves for aphids or mites.",
         "Water regularly and evenly.",
         EXPERT]),
    "dry_leaf": item(
        "Dry leaf",
        "The leaf is dry, brown or yellow and brittle. Common causes are lack of water, heat, root problems or old age of the leaf.",
        ["Check that the soil is moist but not waterlogged.",
         "Remove dead leaves.",
         "If many leaves dry at once, check the roots and stem."]),
    "greening": item(
        "Citrus greening (HLB)",
        "A serious bacterial disease spread by an insect (the psyllid). Leaves show blotchy, uneven yellowing, and fruit stays small and green.",
        ["Report it to a local agriculture office, it spreads between trees.",
         "Control the psyllid insect.",
         "Infected trees usually cannot be cured; an expert should confirm."]),
    "lemon_sooty_mold": item(
        "Sooty mould",
        "A black, sooty coating on the leaf. The fungus grows on the sticky honeydew of sap-sucking insects such as aphids, whiteflies or scales.",
        ["Control the sap-sucking insects first.",
         "Wash leaves with water to remove the black layer.",
         EXPERT]),
    "melanose": item(
        "Melanose",
        "A fungal disease that makes many tiny, raised, dark-brown spots that feel like sandpaper. It starts on dead twigs in the tree.",
        ["Prune out dead wood, it is the source of the fungus.",
         "Remove fallen twigs and leaves.",
         EXPERT]),
    "spider_mites": item(
        "Spider mites",
        "Tiny mites that suck sap from the leaf, causing fine pale speckles, a dull or silvery look and sometimes fine webbing.",
        ["Spray the undersides of leaves with water.",
         "Avoid dusty, dry conditions around the tree.",
         EXPERT]),
    "swallowtail_larval_herbivory_deficiency": item(
        "Swallowtail caterpillar damage",
        "Caterpillars of the swallowtail butterfly eat young leaves, leaving large ragged bites along the edges.",
        ["Pick off the caterpillars by hand.",
         "Check new leaves often, young trees suffer most.",
         EXPERT]),
    "yellow_spot": item(
        "Yellow spot",
        "Yellow spots or patches on the leaf, often from a fungal infection or a nutrient problem.",
        ["Remove badly affected leaves.",
         "Give a balanced citrus fertiliser if the tree looks hungry.",
         EXPERT]),
    "healthy": item(
        "Healthy leaf",
        "No sign of the known lemon diseases, pests or deficiencies was found on this leaf.",
        ["Keep up regular watering, feeding and pruning.",
         "Check new leaves often for insects."]),
}

ADVICE: Dict[str, Dict[str, Dict]] = {"apple": APPLE, "mango": MANGO, "lemon": LEMON}

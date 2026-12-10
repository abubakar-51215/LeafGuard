// Display information for every plant the backend can analyse.
// Class ids must match model_config.json in backend/models/<plant>/.
// Numbers come from the training notebooks (test set, used once).

export type PlantId = "apple" | "mango" | "lemon";

export interface PlantClass {
  id: string;
  title: string;
  text: string; // one short sentence for the "What it detects" list
}

export interface Plant {
  id: PlantId;
  name: string;
  tagline: string;
  multiLabel: boolean; // true = sigmoid (several diseases at once), false = softmax (one class)
  dataset: string;
  model: string;
  metrics: [string, string][];
  modelChoice: string;
  classes: PlantClass[];
  limits: string[];
}

export const PLANTS: Plant[] = [
  {
    id: "apple",
    name: "Apple",
    tagline: "5 diseases + healthy",
    multiLabel: true,
    dataset: "Plant Pathology 2021 (FGVC8), real orchard photos",
    model: "MobileNetV3-Large (ImageNet pretrained, fine-tuned)",
    metrics: [["Test mAP", "0.966"], ["Macro F1", "0.921"], ["Exact-match accuracy", "0.902"], ["Weakest class", "complex (F1 ≈ 0.80)"]],
    modelChoice: "Chosen by validation mAP (0.962) over a custom CNN (0.928), EfficientNet-B0 (0.957) and EfficientNet-B3 (0.951).",
    classes: [
      { id: "scab", title: "Scab", text: "Olive-green to dark velvety spots on leaves and fruit." },
      { id: "rust", title: "Rust", text: "Bright yellow-orange spots on the upper side of the leaf." },
      { id: "frog_eye_leaf_spot", title: "Frog-eye leaf spot", text: "Round spots with a light centre and a dark border." },
      { id: "powdery_mildew", title: "Powdery mildew", text: "A white-grey powdery coating on young leaves." },
      { id: "complex", title: "Complex", text: "Several problems at once. The hardest class for the model." },
      { id: "healthy", title: "Healthy", text: "No sign of the known diseases was found." },
    ],
    limits: [
      "Multi-label: one leaf can show more than one disease at the same time.",
      "The “complex” class is the weakest and is often over-predicted.",
    ],
  },
  {
    id: "mango",
    name: "Mango",
    tagline: "7 problems + healthy",
    multiLabel: false,
    dataset: "Mango Leaf Disease Dataset (Mendeley Data, Bangladesh), 2,353 original photos",
    model: "EfficientNet-B0 (ImageNet pretrained, fine-tuned)",
    metrics: [["Test mAP", "0.999"], ["Macro F1", "0.987"], ["Accuracy", "0.986"], ["Weakest class", "anthracnose (F1 ≈ 0.96)"]],
    modelChoice: "Chosen by validation mAP (≈1.000) over a custom CNN (0.989), MobileNetV3-Large (0.9996) and EfficientNet-B3 (0.9998).",
    classes: [
      { id: "anthracnose", title: "Anthracnose", text: "Dark brown to black irregular spots, worse in humid weather." },
      { id: "bacterial_canker", title: "Bacterial canker", text: "Raised, dark, cracked spots, often with a yellow halo." },
      { id: "cutting_weevil", title: "Cutting weevil", text: "Young leaves and shoots cut off near the base by a beetle." },
      { id: "die_back", title: "Die back", text: "Leaves and twigs dry and die from the tip backwards." },
      { id: "gall_midge", title: "Gall midge", text: "Small raised, wart-like galls made by fly larvae." },
      { id: "powdery_mildew", title: "Powdery mildew", text: "White powdery coating on young leaves and flowers." },
      { id: "sooty_mould", title: "Sooty mould", text: "A black sooty layer growing on insect honeydew." },
      { id: "healthy", title: "Healthy", text: "No sign of the known diseases or pests was found." },
    ],
    limits: [
      "Single-label: the model always picks exactly one class.",
      "Most training photos show one leaf on a black background; very different photos may be less accurate.",
      "The test set is small (354 photos), so the scores are optimistic.",
      "Dry, discoloured leaves (die back) are not green, so the colour check may flag them; you can still see the model's guess.",
    ],
  },
  {
    id: "lemon",
    name: "Lemon",
    tagline: "17 problems + healthy",
    multiLabel: false,
    dataset: "Large-Scale Lemon Leaf Disease and Pest Dataset (Mendeley Data, Bangladesh), 17,586 photos",
    model: "MobileNetV3-Large (ImageNet pretrained, fine-tuned, lr 1e-3)",
    metrics: [["Test mAP", "0.903"], ["Macro F1", "0.856"], ["Accuracy", "0.889"], ["Weakest class", "bacterial blight (F1 ≈ 0.38)"]],
    modelChoice: "Chosen by validation mAP (0.903) over a custom CNN (0.810), EfficientNet-B3 (0.895) and EfficientNet-B0 (0.892).",
    classes: [
      { id: "algal_leaf_spot", title: "Algal leaf spot", text: "Rusty-orange to grey velvety raised spots." },
      { id: "anthracnose", title: "Anthracnose", text: "Brown to dark dead patches on leaves and twigs." },
      { id: "bacterial_blight", title: "Bacterial blight", text: "Dark, water-soaked spots. The hardest class for the model." },
      { id: "black_spot", title: "Black spot", text: "Small, dark, sunken spots on leaves and fruit." },
      { id: "citrus_canker", title: "Citrus canker", text: "Raised, corky brown spots with a yellow ring." },
      { id: "citrus_hindu_mite", title: "Citrus hindu mite", text: "Yellow patches along the veins under a fine web." },
      { id: "citrus_leafminer", title: "Citrus leafminer", text: "Silvery winding tunnels inside young leaves." },
      { id: "citrus_pest", title: "Citrus pest damage", text: "General insect damage: holes, spots or sticky leaves." },
      { id: "citrus_scab", title: "Citrus scab", text: "Raised, rough, wart-like scabs on young leaves." },
      { id: "curl_leaf", title: "Leaf curl", text: "Leaves curl, cup or twist." },
      { id: "dry_leaf", title: "Dry leaf", text: "Dry, brown or yellow, brittle leaf." },
      { id: "greening", title: "Citrus greening", text: "Blotchy, uneven yellowing of the leaf." },
      { id: "lemon_sooty_mold", title: "Sooty mould", text: "A black sooty layer on insect honeydew." },
      { id: "melanose", title: "Melanose", text: "Many tiny raised dark spots, rough like sandpaper." },
      { id: "spider_mites", title: "Spider mites", text: "Fine pale speckles and a dull, silvery look." },
      { id: "swallowtail_larval_herbivory_deficiency", title: "Swallowtail caterpillar damage", text: "Large ragged bites along the leaf edge." },
      { id: "yellow_spot", title: "Yellow spot", text: "Yellow spots or patches on the leaf." },
      { id: "healthy", title: "Healthy", text: "No sign of the known problems was found." },
    ],
    limits: [
      "Single-label: the model always picks exactly one class.",
      "Bacterial blight and melanose are often confused with citrus canker.",
      "Classes include pests and deficiencies, not only diseases.",
      "All photos come from Bangladesh on a plain background; other places or cameras may lower accuracy.",
    ],
  },
];

export const PLANT_IDS = PLANTS.map((p) => p.id);
export const DEFAULT_PLANT: PlantId = "apple";

export function getPlant(id: string): Plant {
  return PLANTS.find((p) => p.id === id) ?? PLANTS[0];
}

/** Readable name of a class, e.g. "swallowtail_larval_herbivory_deficiency" -> "Swallowtail caterpillar damage". */
export function classTitle(plant: string, label: string): string {
  const found = getPlant(plant).classes.find((c) => c.id === label);
  if (found) return found.title;
  const text = label.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export const TOTAL_CLASSES = PLANTS.reduce((n, p) => n + p.classes.length, 0);
